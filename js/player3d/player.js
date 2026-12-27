/** Interactive WebGL 3D exercise player with touch-scroll safety and form compare. */
import * as THREE from "./vendor/three.module.js";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { Library } from "./asset.js";
import { paintMuscles, paintSpot } from "./paint.js";
import { Skin } from "./skin.js";

const FOV = 6;
const GOOD = 0x03d173;
const BAD = 0xff2417;
const STEEL = [0xd4dcde, 0xbac1c2];
const ease = (t) => t * t * (3 - 2 * t);
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchScrollViewport = () =>
  typeof matchMedia === "function" &&
  (matchMedia("(max-width: 1199px)").matches || matchMedia("(pointer: coarse)").matches);

const up = new THREE.Vector3(0, 1, 0);
const head = new THREE.Vector3();
const tail = new THREE.Vector3();

function equipment(asset) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(asset.floats("positions"), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(asset.floats("normals"), 3));
  geometry.setIndex(new THREE.BufferAttribute(asset.array("indices", Uint16Array), 1));
  let start = 0;
  const materials = asset.header.colors.map((color, i) => {
    geometry.addGroup(start, asset.header.counts[i], i);
    start += asset.header.counts[i];
    return new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide });
  });
  return new THREE.Mesh(geometry, materials);
}

function primitive([shape, width, depth, color]) {
  const geometry =
    shape === 0
      ? new THREE.CylinderGeometry(0.5, 0.5, 1, 24)
      : shape === 1
        ? new THREE.BoxGeometry()
        : new THREE.SphereGeometry(0.5, 24, 16);
  const roughness = STEEL.includes(color) ? 0.35 : 0.72;
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness }));
  mesh.scale.set(width, 1, depth);
  return mesh;
}

function stretch(mesh, ends, at) {
  tail.set(ends[at], ends[at + 1], ends[at + 2]);
  head.set(ends[at + 3], ends[at + 4], ends[at + 5]);
  const length = tail.distanceTo(head);
  mesh.visible = length > 0.0001;
  if (!mesh.visible) return;
  mesh.position.lerpVectors(tail, head, 0.5);
  mesh.scale.y = length;
  mesh.quaternion.setFromUnitVectors(up, head.sub(tail).divideScalar(length));
}

function place(mesh, at, i) {
  mesh.position.set(at[i], at[i + 1], at[i + 2]);
  mesh.quaternion.set(at[i + 3], at[i + 4], at[i + 5], at[i + 6]).normalize();
}

function surface(height) {
  const water = new THREE.MeshStandardMaterial({
    color: 0x4aa3d8,
    roughness: 0.15,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.3), water);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = height;
  mesh.renderOrder = 5;
  return mesh;
}

function floor(spots) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    for (const [x, z, radius, opacity] of spots) {
      const cx = (x + 1.25) * 204.8;
      const cy = (z + 1.25) * 204.8;
      const r = radius * 204.8;
      const fade = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      fade.addColorStop(0, `rgba(0, 0, 0, ${opacity})`);
      fade.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 512, 512);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export class ExercisePlayer {
  constructor(canvas, options) {
    this.canvas = canvas;
    this.options = options || {};
    this.library = options.library || new Library(options.data);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

    this.paint = {
      tint: { value: new THREE.Color() },
      bias: { value: 0 },
      gain: { value: 0 },
      most: { value: 0 }
    };
    this.accent = new THREE.Color();
    // Textures remain per-renderer because WebGL textures cannot be shared across contexts.
    this.skins = new Map();
    this.loaded = null;
    this.request = null;
    this.raf = 0;
    this.last = 0;
    this.clock = 0;
    this.running = true;
    this.weights = { good: 1 };
    this.change = null;
    this.move = null;
    this.home = null;
    this.opacity = [];
    this.muscle = 0;
    this.mistake = null;
    this.wrong = false;
    this.speed = options.speed ?? 0.75;
    this._disposed = false;

    this.setColors(options.accent ?? 0x5ef2d6, options.background ?? null);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c3cf, 1.5));
    for (const [strength, x, y, z] of [
      [2.1, -2.5, 5, 3.5],
      [0.9, 2, 2, -3],
      [0.5, 1, 0, 2]
    ]) {
      const light = new THREE.DirectionalLight(0xffffff, strength);
      light.position.set(x, y, z);
      this.scene.add(light);
    }

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.autoRotateSpeed = 0.9;
    this.controls.addEventListener("start", () => {
      this.move = null;
      this.controls.autoRotate = false;
    });
    this.controls.addEventListener("change", () => this._wake());

    this._installTouchScrollGuard();

    this.size = new ResizeObserver(() => this._resize());
    this.size.observe(canvas);

    this._down = [0, 0];
    this._onPointerDownPick = (e) => {
      this._down = [e.clientX, e.clientY];
    };
    this._onPointerUpPick = (e) => {
      if (Math.hypot(e.clientX - this._down[0], e.clientY - this._down[1]) < 5) {
        this._pick(e);
      }
    };
    canvas.addEventListener("pointerdown", this._onPointerDownPick);
    canvas.addEventListener("pointerup", this._onPointerUpPick);
  }

  _installTouchScrollGuard() {
    const canvas = this.canvas;
    const activeTouches = new Map();
    let gesture = null; // null | 'scroll' | 'orbit' | 'pinch'

    const syncTouchAction = () => {
      canvas.style.touchAction = isTouchScrollViewport() ? "pan-y" : "none";
    };
    syncTouchAction();

    this._onTouchDown = (e) => {
      if (e.pointerType !== "touch" || !isTouchScrollViewport()) return;
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size >= 2) {
        gesture = "pinch";
      } else {
        gesture = null;
      }
    };

    this._onTouchMove = (e) => {
      if (e.pointerType !== "touch" || !isTouchScrollViewport()) return;
      const start = activeTouches.get(e.pointerId);
      if (!start) return;
      if (activeTouches.size >= 2) {
        gesture = "pinch";
        return;
      }
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (gesture === null && (dx > 6 || dy > 6)) {
        gesture = dy > dx * 1.1 ? "scroll" : "orbit";
      }
      if (gesture === "scroll") {
        // Let the browser perform native vertical page scroll without rotating the model.
        e.stopImmediatePropagation();
      }
    };

    this._onTouchEnd = (e) => {
      if (e.pointerType !== "touch") return;
      activeTouches.delete(e.pointerId);
      if (activeTouches.size === 0) gesture = null;
      else if (activeTouches.size === 1) gesture = "orbit";
    };

    canvas.addEventListener("pointerdown", this._onTouchDown, { capture: true });
    canvas.addEventListener("pointermove", this._onTouchMove, { capture: true });
    canvas.addEventListener("pointerup", this._onTouchEnd, { capture: true });
    canvas.addEventListener("pointercancel", this._onTouchEnd, { capture: true });
    window.addEventListener("resize", syncTouchAction);
    this._syncTouchAction = syncTouchAction;
  }

  get playing() {
    return this.running;
  }

  get frame() {
    return Math.floor(this.clock);
  }

  get frames() {
    return this.loaded?.skin.frames ?? 0;
  }

  get fps() {
    return this.loaded?.skin.clip.header.fps ?? 30;
  }

  async load(id, sex, opacity = []) {
    this.request?.abort();
    const request = (this.request = new AbortController());
    const clip = await this.library.clip(id, sex, request.signal);
    const { rig, prop, stationary, pieces = [], rigid = [] } = clip.header;
    const [bones, moving, fixed, texture, ...machine] = await Promise.all([
      this.library.rig(rig),
      prop ? this.library.equipment(prop) : null,
      stationary ? this.library.equipment(stationary) : null,
      this._texture(sex),
      ...[...pieces.map(([name]) => name), ...rigid].map((name) => this.library.equipment(name))
    ]);
    if (request.signal.aborted || this._disposed) return false;

    const skin = new Skin(clip, bones);
    this._clear();

    const group = new THREE.Group();
    const body = new THREE.BufferGeometry();
    const count = skin.weld.length;
    for (const [name, size] of [["position", 3], ["normal", 3], ["paint", 1]]) {
      body.setAttribute(name, new THREE.BufferAttribute(new Float32Array(count * size), size));
    }
    body.setAttribute("uv", new THREE.BufferAttribute(bones.array("uv", Uint16Array), 2, true));
    body.setIndex(new THREE.BufferAttribute(skin.indices, 1));
    const figure = new THREE.Mesh(body, this._skinMaterial(texture));
    figure.frustumCulled = false;
    group.add(figure);

    if (fixed) group.add(equipment(fixed));
    const props = [];
    if (moving) {
      const mesh = equipment(moving);
      const joints = skin.propJoints.length ? skin.propJoints : [null];
      joints.forEach((joint, i) => props.push([joint, i ? mesh.clone() : mesh]));
      group.add(...props.map(([, object]) => object));
    }
    const parts = [];
    for (const part of clip.header.parts ?? []) {
      const mesh = primitive(part);
      group.add(mesh);
      if (part.length === 4) parts.push(mesh);
      else stretch(mesh, part, 4);
    }
    machine.forEach((asset, i) => {
      const mesh = equipment(asset);
      if (i < pieces.length) place(mesh, pieces[i].slice(1), 0);
      group.add(mesh);
    });
    const turning = rigid.length ? group.children.slice(-rigid.length) : [];
    if (clip.header.water) group.add(surface(clip.header.water));
    if (clip.header.shadows && !clip.header.water) group.add(floor(clip.header.shadows));

    this.scene.add(group);
    this.loaded = { skin, group, body, props, parts, rigid: turning };

    this.clock = 0;
    this.last = 0;
    this.weights = { good: 1 };
    this.change = null;
    this.move = null;
    this.mistake = null;
    this.wrong = false;
    this.muscle = 0;
    this.opacity = opacity.map((o) => 0.8 * o);
    this._applyHome(clip.header.camera);
    this.controls.autoRotate = !still();
    this._look(this.home);
    this._draw();
    this._repaint();
    this._resize();
    this._wake();
    return true;
  }

  play() {
    this.running = true;
    this._wake();
  }

  pause() {
    this.running = false;
    this._wake();
  }

  seek(frame) {
    if (!this.frames) return;
    this.clock = ((Math.round(frame) % this.frames) + this.frames) % this.frames;
    this._draw();
    this._wake();
  }

  select(muscle) {
    this.muscle = muscle;
    this._repaint();
    this._wake();
  }

  compare(mistake, wrong = true) {
    if (!this.loaded) return;
    const placeChanged = mistake?.id !== this.mistake?.id;
    this.mistake = mistake;
    this.wrong = Boolean(mistake) && wrong;
    const to = this.wrong ? mistake.id : "good";
    if (still()) {
      this.change = null;
      this.weights = { [to]: 1 };
      this._draw();
    } else if (this.weights[to] !== 1) {
      this.change = { from: { ...this.weights }, to, time: 0 };
    } else {
      this.change = null;
    }
    if (placeChanged) {
      const guide = mistake && this.loaded.skin.clip.header.guides?.[mistake.id];
      const view = guide ? this._view(guide) : this.home;
      if (view) this._go(view);
    }
    this._repaint();
    this._wake();
  }

  setCameraPreset(preset) {
    if (!this.home) return;
    this.controls.autoRotate = false;
    if (preset === "front") {
      this._go({
        target: this.home.target.clone(),
        from: new THREE.Vector3(0, 0.14, 1).normalize(),
        distance: this.home.distance
      });
    } else if (preset === "side") {
      this._go({
        target: this.home.target.clone(),
        from: new THREE.Vector3(1, 0.14, 0.08).normalize(),
        distance: this.home.distance
      });
    } else {
      this._go(this.home);
    }
    this._wake();
  }

  resetView() {
    if (!this.home) return;
    this.controls.autoRotate = false;
    this._go(this.home);
    this._wake();
  }

  zoomBy(factor) {
    if (!this.home) return;
    this.controls.autoRotate = false;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const minD = this.home.distance * 0.55;
    const maxD = this.home.distance * 2.0;
    const nextDist = Math.max(minD, Math.min(maxD, offset.length() * factor));
    const from = offset.normalize();
    this._go({
      target: this.controls.target.clone(),
      from,
      distance: nextDist
    });
    this._wake();
  }

  setColors(accent, background) {
    this.accent.set(accent);
    this.scene.background = background === null ? null : new THREE.Color(background);
    this._repaint();
    this._wake();
  }

  setThemeAccent(accentHex) {
    this.setColors(accentHex, null);
  }

  dispose() {
    this._disposed = true;
    this.request?.abort();
    cancelAnimationFrame(this.raf);
    this.size.disconnect();
    this.canvas.removeEventListener("pointerdown", this._onPointerDownPick);
    this.canvas.removeEventListener("pointerup", this._onPointerUpPick);
    this.canvas.removeEventListener("pointerdown", this._onTouchDown, { capture: true });
    this.canvas.removeEventListener("pointermove", this._onTouchMove, { capture: true });
    this.canvas.removeEventListener("pointerup", this._onTouchEnd, { capture: true });
    this.canvas.removeEventListener("pointercancel", this._onTouchEnd, { capture: true });
    window.removeEventListener("resize", this._syncTouchAction);
    this.controls.dispose();
    this._clear();
    for (const skin of this.skins.values()) {
      void skin.then((t) => t.dispose()).catch(() => {});
    }
    this.skins.clear();
    this.renderer.dispose();
  }

  _applyHome(framing) {
    this.home = this._view(framing);
    this.controls.minDistance = this.home.distance * 0.55;
    this.controls.maxDistance = this.home.distance * 2.0;
  }

  _clear() {
    if (!this.loaded) return;
    this.scene.remove(this.loaded.group);
    this.loaded.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat()) {
        if (material instanceof THREE.MeshBasicMaterial) material.map?.dispose();
        material.dispose();
      }
    });
    this.loaded = null;
  }

  _texture(sex) {
    let skin = this.skins.get(sex);
    if (!skin) {
      skin = new THREE.TextureLoader().loadAsync(this.library.skin(sex)).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.flipY = false;
        texture.needsUpdate = true;
        texture.anisotropy = 4;
        return texture;
      });
      skin.catch(() => this.skins.delete(sex));
      this.skins.set(sex, skin);
    }
    return skin;
  }

  _skinMaterial(map) {
    const material = new THREE.MeshStandardMaterial({
      map,
      color: 0xcad5e1,
      roughness: 0.6,
      side: THREE.DoubleSide
    });
    material.onBeforeCompile = (shader) => {
      for (const [name, uniform] of Object.entries(this.paint)) {
        shader.uniforms["paint_" + name] = uniform;
      }
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float paint;\nvarying float vPaint;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaint = paint;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying float vPaint;\nuniform vec3 paint_tint;\nuniform float paint_bias, paint_gain, paint_most;"
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          float mark = smoothstep(0.0, 1.0, clamp(paint_bias + vPaint * paint_gain, 0.0, 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, paint_tint, paint_most * mark);`
        );
    };
    return material;
  }

  _repaint() {
    if (!this.loaded) return;
    const { skin, body } = this.loaded;
    const radius = this.mistake && skin.clip.header.guides?.[this.mistake.id]?.radius;
    const spot = this.mistake && radius ? paintSpot(skin, this.mistake.region, radius) : null;
    const weights = spot ?? paintMuscles(skin, this.opacity, this.muscle);
    const { tint, bias, gain, most } = this.paint;
    if (spot) {
      tint.value.set(this.wrong ? BAD : GOOD);
      most.value = 0.9;
      bias.value = 0;
      gain.value = 1.2;
    } else {
      tint.value.copy(this.accent);
      most.value = 0.8;
      bias.value = 0;
      gain.value = 1;
    }
    const paintAttr = body.getAttribute("paint");
    skin.weld.forEach((id, i) => paintAttr.setX(i, weights[id]));
    paintAttr.needsUpdate = true;
  }

  _draw() {
    if (!this.loaded) return;
    const { skin, body, props, parts, rigid } = this.loaded;
    skin.pose(this.frame, this.weights);
    const position = body.getAttribute("position").array;
    const normal = body.getAttribute("normal").array;
    for (let i = 0; i < skin.weld.length; i++) {
      const k = 3 * skin.weld[i];
      for (let c = 0; c < 3; c++) {
        position[3 * i + c] = skin.points[k + c];
        normal[3 * i + c] = skin.normals[k + c];
      }
    }
    body.getAttribute("position").needsUpdate = true;
    body.getAttribute("normal").needsUpdate = true;
    for (const [joint, object] of props) {
      if (joint === null) object.position.copy(skin.bar);
      else skin.hold(joint, object.position, object.quaternion);
    }
    parts.forEach((part, i) => stretch(part, skin.ends, 6 * i));
    rigid.forEach((part, i) => place(part, skin.places, 7 * i));
    this.options.onFrame?.(this.frame);
  }

  _wake() {
    if (this._disposed) return;
    this.raf ||= requestAnimationFrame((time) => this._tick(time));
  }

  _tick(time) {
    this.raf = 0;
    if (this._disposed) return;
    const dt = Math.min(1 / 12, this.last ? (time - this.last) / 1000 : 0);
    this.last = time;
    let stale = false;

    if (this.loaded) {
      if (this.change) {
        const change = this.change;
        change.time += dt;
        const t = Math.min(1, change.time / 0.6);
        this.weights = Object.fromEntries(
          Object.entries(change.from).map(([k, w]) => [k, w * (1 - ease(t))])
        );
        this.weights[change.to] = (this.weights[change.to] ?? 0) + ease(t);
        if (t === 1) {
          this.weights = { [change.to]: 1 };
          this.change = null;
        }
        stale = true;
      }
      if (this.move) {
        const move = this.move;
        move.time += dt;
        const t = ease(Math.min(1, move.time / 0.44));
        this._look({
          target: move.from.target.clone().lerp(move.to.target, t),
          from: move.from.from.clone().lerp(move.to.from, t).normalize(),
          distance: move.from.distance + (move.to.distance - move.from.distance) * t
        });
        if (t === 1) this.move = null;
      }
      if (this.running) {
        const before = this.frame;
        const rush = this.loaded.skin.rushes ? (this.weights.tempo ?? 0) : 0;
        this.clock = (this.clock + dt * this.fps * this.speed * (1 + rush)) % this.frames;
        stale ||= before !== this.frame;
      }
      if (stale) this._draw();
      if (!this.move) this.controls.update(dt);
    }

    this.renderer.render(this.scene, this.camera);
    if (this.loaded && (this.running || this.change || this.move)) this._wake();
    else this.last = 0;
  }

  _view({ center, from, height, width }) {
    const aspect = Math.max(0.5, this.camera.aspect || 1);
    const tall = Math.max(height, width / aspect);
    return {
      target: new THREE.Vector3(...center),
      from: new THREE.Vector3(...from).normalize(),
      distance: tall / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    };
  }

  _look({ target, from, distance }) {
    this.controls.target.copy(target);
    this.camera.position.copy(target).addScaledVector(from, distance);
    this.camera.lookAt(target);
  }

  _go(to) {
    if (still()) return this._look(to);
    const from = this.camera.position.clone().sub(this.controls.target);
    const distance = from.length();
    this.move = {
      from: { target: this.controls.target.clone(), from: from.normalize(), distance },
      to,
      time: 0
    };
  }

  _resize() {
    if (this._disposed) return;
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    const header = this.loaded?.skin.clip.header;
    if (header) {
      this._applyHome(header.camera);
      const guide = this.mistake && header.guides?.[this.mistake.id];
      this.move = null;
      this._look(guide ? this._view(guide) : this.home);
    }
    this._wake();
  }

  _pick(event) {
    if (!this.loaded || !this.options.onMuscle) return;
    const box = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      ),
      this.camera
    );
    const { points, triangles, clip } = this.loaded.skin;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const hit = new THREE.Vector3();
    let nearest = Infinity;
    let muscle = 0;
    let start = 0;
    clip.header.counts.forEach((size, group) => {
      for (let i = start; i < start + size; i += 3) {
        a.fromArray(points, 3 * triangles[i]);
        b.fromArray(points, 3 * triangles[i + 1]);
        c.fromArray(points, 3 * triangles[i + 2]);
        if (!ray.ray.intersectTriangle(a, b, c, false, hit)) continue;
        const distance = hit.distanceTo(ray.ray.origin);
        if (distance < nearest) {
          nearest = distance;
          muscle = group;
        }
      }
      start += size;
    });
    this.options.onMuscle(muscle);
  }
}
