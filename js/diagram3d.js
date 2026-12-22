/* ==========================================================================
   PULSE STUDIO — Zero-Dependency Interactive 3D Biomechanical Diagram Engine
   Renders a 3D perspective articulated athlete model on HTML5 Canvas with
   touch/pointer 360° orbit, camera presets, slow-mo playback & 8 movements.
   ========================================================================== */

(function (global) {
  "use strict";

  const LIMBS = [
    ["pelvis", "spine", 12, "core"],
    ["spine", "neck", 13, "chest"],
    ["neck", "head", 7, "traps"],
    ["neck", "lShoulder", 7, "shoulders"],
    ["neck", "rShoulder", 7, "shoulders"],
    ["lShoulder", "lElbow", 8, "biceps"],
    ["rShoulder", "rElbow", 8, "biceps"],
    ["lElbow", "lWrist", 6.5, "triceps"],
    ["rElbow", "rWrist", 6.5, "triceps"],
    ["pelvis", "lHip", 9, "glutes"],
    ["pelvis", "rHip", 9, "glutes"],
    ["lHip", "lKnee", 10.5, "quads"],
    ["rHip", "rKnee", 10.5, "quads"],
    ["lKnee", "lAnkle", 8.5, "calves"],
    ["rKnee", "rAnkle", 8.5, "calves"],
    ["lAnkle", "lFoot", 6, "calves"],
    ["rAnkle", "rFoot", 6, "calves"]
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth01(phase) { return 0.5 - 0.5 * Math.cos(phase * Math.PI * 2); }

  function computePose(exerciseId, phase) {
    const p = smooth01(phase); // 0 -> 1 -> 0 smooth rep cycle
    const alt = Math.sin(phase * Math.PI * 2); // -1 .. +1 alternating

    // Neutral standing athletic skeleton in meters (y up, 0 = floor)
    const j = {
      head:      [0, 1.68, 0],
      neck:      [0, 1.48, 0],
      spine:     [0, 1.20, 0],
      pelvis:    [0, 0.94, 0],
      lShoulder: [-0.20, 1.44, 0],
      rShoulder: [ 0.20, 1.44, 0],
      lElbow:    [-0.25, 1.16, 0.04],
      rElbow:    [ 0.25, 1.16, 0.04],
      lWrist:    [-0.24, 0.90, 0.12],
      rWrist:    [ 0.24, 0.90, 0.12],
      lHip:      [-0.12, 0.92, 0],
      rHip:      [ 0.12, 0.92, 0],
      lKnee:     [-0.14, 0.50, 0.02],
      rKnee:     [ 0.14, 0.50, 0.02],
      lAnkle:    [-0.14, 0.08, 0],
      rAnkle:    [ 0.14, 0.08, 0],
      lFoot:     [-0.14, 0.03, 0.14],
      rFoot:     [ 0.14, 0.03, 0.14]
    };

    let readout = "Athletic Alignment";

    if (exerciseId === "squat") {
      const drop = p * 0.36;
      const hipBack = p * -0.24;
      const leanZ = p * 0.16;
      j.lAnkle = [-0.19, 0.08, 0]; j.rAnkle = [0.19, 0.08, 0];
      j.lFoot  = [-0.21, 0.03, 0.15]; j.rFoot  = [0.21, 0.03, 0.15];
      j.lKnee  = [-0.21, 0.50 - drop * 0.14, 0.04 + p * 0.18];
      j.rKnee  = [ 0.21, 0.50 - drop * 0.14, 0.04 + p * 0.18];
      j.pelvis = [0, 0.94 - drop, hipBack];
      j.lHip   = [-0.13, 0.92 - drop, hipBack];
      j.rHip   = [ 0.13, 0.92 - drop, hipBack];
      j.spine  = [0, 1.20 - drop * 0.95, hipBack * 0.55 + leanZ * 0.3];
      j.neck   = [0, 1.48 - drop * 0.88, hipBack * 0.2 + leanZ];
      j.head   = [0, 1.68 - drop * 0.86, hipBack * 0.15 + leanZ + 0.04];
      j.lShoulder = [-0.20, 1.44 - drop * 0.88, leanZ * 0.9];
      j.rShoulder = [ 0.20, 1.44 - drop * 0.88, leanZ * 0.9];
      // Arms raise forward as counterbalance
      j.lElbow = [-0.22, 1.18 - drop * 0.65 + p * 0.16, 0.10 + p * 0.28];
      j.rElbow = [ 0.22, 1.18 - drop * 0.65 + p * 0.16, 0.10 + p * 0.28];
      j.lWrist = [-0.18, 0.96 - drop * 0.45 + p * 0.36, 0.18 + p * 0.48];
      j.rWrist = [ 0.18, 0.96 - drop * 0.45 + p * 0.36, 0.18 + p * 0.48];
      readout = `Knee Flex ${Math.round(lerp(174, 88, p))}°`;
    } else if (exerciseId === "lunge") {
      const drop = p * 0.30;
      j.lAnkle = [-0.13, 0.08, 0.28];
      j.lFoot  = [-0.13, 0.03, 0.42];
      j.lKnee  = [-0.13, 0.50 - drop * 0.2, 0.26 + p * 0.08];
      j.rAnkle = [0.13, 0.08 + p * 0.04, -0.34 - p * 0.16];
      j.rFoot  = [0.13, 0.03, -0.26 - p * 0.14];
      j.rKnee  = [0.13, 0.48 - drop * 1.12, -0.10 - p * 0.08];
      j.pelvis = [0, 0.93 - drop, -0.02];
      j.lHip   = [-0.12, 0.91 - drop, 0.01];
      j.rHip   = [ 0.12, 0.91 - drop, -0.04];
      j.spine  = [0, 1.20 - drop, 0.00];
      j.neck   = [0, 1.48 - drop, 0.02];
      j.head   = [0, 1.68 - drop, 0.03];
      j.lShoulder = [-0.20, 1.44 - drop, 0.02];
      j.rShoulder = [ 0.20, 1.44 - drop, 0.02];
      j.lElbow = [-0.24, 1.16 - drop, -0.04];
      j.rElbow = [ 0.24, 1.16 - drop, 0.08];
      j.lWrist = [-0.20, 0.96 - drop, 0.08];
      j.rWrist = [ 0.20, 1.00 - drop, 0.20];
      readout = `Front Knee ${Math.round(lerp(170, 92, p))}°`;
    } else if (exerciseId === "bridge") {
      const lift = p * 0.28;
      j.head   = [0, 0.14, -0.68];
      j.neck   = [0, 0.13, -0.50];
      j.lShoulder = [-0.20, 0.13, -0.46];
      j.rShoulder = [ 0.20, 0.13, -0.46];
      j.spine  = [0, 0.13 + lift * 0.55, -0.22];
      j.pelvis = [0, 0.14 + lift, 0.06];
      j.lHip   = [-0.12, 0.14 + lift, 0.06];
      j.rHip   = [ 0.12, 0.14 + lift, 0.06];
      j.lKnee  = [-0.14, 0.44 + lift * 0.18, 0.34];
      j.rKnee  = [ 0.14, 0.44 + lift * 0.18, 0.34];
      j.lAnkle = [-0.14, 0.07, 0.46];
      j.rAnkle = [ 0.14, 0.07, 0.46];
      j.lFoot  = [-0.14, 0.03, 0.58];
      j.rFoot  = [ 0.14, 0.03, 0.58];
      j.lElbow = [-0.26, 0.08, -0.18];
      j.rElbow = [ 0.26, 0.08, -0.18];
      j.lWrist = [-0.26, 0.05, 0.12];
      j.rWrist = [ 0.26, 0.05, 0.12];
      readout = `Hip Extension ${Math.round(lerp(122, 178, p))}°`;
    } else if (exerciseId === "skater") {
      const shiftX = alt * 0.34;
      const hopY = Math.abs(Math.cos(phase * Math.PI * 2)) * 0.12;
      const crouch = 0.16 - hopY * 0.7;
      j.pelvis = [shiftX, 0.88 - crouch, -0.06];
      j.lHip   = [shiftX - 0.11, 0.86 - crouch, -0.06];
      j.rHip   = [shiftX + 0.11, 0.86 - crouch, -0.06];
      j.spine  = [shiftX * 0.96, 1.14 - crouch, 0.04];
      j.neck   = [shiftX * 0.92, 1.40 - crouch, 0.14];
      j.head   = [shiftX * 0.90, 1.58 - crouch, 0.18];
      j.lShoulder = [shiftX - 0.20, 1.36 - crouch, 0.12];
      j.rShoulder = [shiftX + 0.20, 1.36 - crouch, 0.12];
      // Stance vs trailing leg
      if (alt >= 0) {
        j.rKnee = [shiftX + 0.12, 0.48 - crouch * 0.4, 0.08];
        j.rAnkle = [shiftX + 0.12, 0.08 + hopY * 0.5, 0.02];
        j.rFoot  = [shiftX + 0.12, 0.03 + hopY * 0.5, 0.16];
        j.lKnee  = [shiftX - 0.06, 0.46, -0.22];
        j.lAnkle = [shiftX + 0.16, 0.24, -0.40];
        j.lFoot  = [shiftX + 0.20, 0.20, -0.46];
      } else {
        j.lKnee = [shiftX - 0.12, 0.48 - crouch * 0.4, 0.08];
        j.lAnkle = [shiftX - 0.12, 0.08 + hopY * 0.5, 0.02];
        j.lFoot  = [shiftX - 0.12, 0.03 + hopY * 0.5, 0.16];
        j.rKnee  = [shiftX + 0.06, 0.46, -0.22];
        j.rAnkle = [shiftX - 0.16, 0.24, -0.40];
        j.rFoot  = [shiftX - 0.20, 0.20, -0.46];
      }
      j.lElbow = [shiftX - 0.24 - alt * 0.12, 1.10 - crouch, 0.16 + alt * 0.15];
      j.rElbow = [shiftX + 0.24 - alt * 0.12, 1.10 - crouch, 0.16 - alt * 0.15];
      j.lWrist = [shiftX - 0.12 + alt * 0.22, 1.00 - crouch, 0.28 + alt * 0.16];
      j.rWrist = [shiftX + 0.12 + alt * 0.22, 1.00 - crouch, 0.28 - alt * 0.16];
      readout = `Lateral Stick · ${alt >= 0 ? "Right" : "Left"} Leg`;
    } else if (exerciseId === "pushup") {
      const dip = p * 0.28;
      const topY = 0.54 - dip;
      j.lAnkle = [-0.10, 0.10, -0.68]; j.rAnkle = [0.10, 0.10, -0.68];
      j.lFoot  = [-0.10, 0.03, -0.70]; j.rFoot  = [0.10, 0.03, -0.70];
      j.lKnee  = [-0.11, 0.20 - dip * 0.25, -0.34]; j.rKnee = [0.11, 0.20 - dip * 0.25, -0.34];
      j.pelvis = [0, 0.34 - dip * 0.52, -0.02];
      j.lHip   = [-0.11, 0.34 - dip * 0.52, -0.02]; j.rHip = [0.11, 0.34 - dip * 0.52, -0.02];
      j.spine  = [0, 0.44 - dip * 0.75, 0.24];
      j.neck   = [0, topY, 0.48];
      j.head   = [0, topY + 0.07, 0.66];
      j.lShoulder = [-0.21, topY - 0.02, 0.45]; j.rShoulder = [0.21, topY - 0.02, 0.45];
      j.lWrist = [-0.27, 0.04, 0.46]; j.rWrist = [0.27, 0.04, 0.46];
      j.lElbow = [-0.30 - p * 0.12, lerp(0.30, 0.24, p), 0.42 - p * 0.16];
      j.rElbow = [ 0.30 + p * 0.12, lerp(0.30, 0.24, p), 0.42 - p * 0.16];
      readout = `Elbow Track ${Math.round(lerp(168, 86, p))}°`;
    } else if (exerciseId === "row") {
      const pull = p;
      j.lAnkle = [-0.15, 0.08, 0]; j.rAnkle = [0.15, 0.08, 0];
      j.lFoot  = [-0.15, 0.03, 0.14]; j.rFoot = [0.15, 0.03, 0.14];
      j.lKnee  = [-0.16, 0.48, 0.08]; j.rKnee = [0.16, 0.48, 0.08];
      j.pelvis = [0, 0.88, -0.18];
      j.lHip   = [-0.12, 0.87, -0.18]; j.rHip = [0.12, 0.87, -0.18];
      j.spine  = [0, 1.07, 0.04];
      j.neck   = [0, 1.24, 0.28];
      j.head   = [0, 1.34, 0.43];
      j.lShoulder = [-0.21, 1.20, 0.24]; j.rShoulder = [0.21, 1.20, 0.24];
      j.lElbow = [-0.25, lerp(0.92, 1.14, pull), lerp(0.24, 0.02, pull)];
      j.rElbow = [ 0.25, lerp(0.92, 1.14, pull), lerp(0.24, 0.02, pull)];
      j.lWrist = [-0.23, lerp(0.64, 0.92, pull), lerp(0.26, 0.14, pull)];
      j.rWrist = [ 0.23, lerp(0.64, 0.92, pull), lerp(0.26, 0.14, pull)];
      readout = `Hip Hinge 45° · Pull ${Math.round(pull * 100)}%`;
    } else if (exerciseId === "press") {
      const push = p;
      j.lElbow = [-0.29 + push * 0.10, lerp(1.26, 1.66, push), 0.04];
      j.rElbow = [ 0.29 - push * 0.10, lerp(1.26, 1.66, push), 0.04];
      j.lWrist = [-0.28 + push * 0.12, lerp(1.50, 1.98, push), 0.04];
      j.rWrist = [ 0.28 - push * 0.12, lerp(1.50, 1.98, push), 0.04];
      readout = `Overhead Stack ${Math.round(lerp(90, 176, push))}°`;
    } else if (exerciseId === "plank") {
      const breath = Math.sin(phase * Math.PI * 2) * 0.015;
      j.lAnkle = [-0.11, 0.10, -0.72]; j.rAnkle = [0.11, 0.10, -0.72];
      j.lFoot  = [-0.11, 0.03, -0.74]; j.rFoot  = [0.11, 0.03, -0.74];
      j.lKnee  = [-0.12, 0.18, -0.36]; j.rKnee  = [0.12, 0.18, -0.36];
      j.pelvis = [0, 0.27 + breath, -0.02];
      j.lHip   = [-0.11, 0.27 + breath, -0.02]; j.rHip = [0.11, 0.27 + breath, -0.02];
      j.spine  = [0, 0.31 + breath, 0.24];
      j.neck   = [0, 0.35, 0.48];
      j.head   = [0, 0.38, 0.66];
      j.lShoulder = [-0.20, 0.33, 0.46]; j.rShoulder = [0.20, 0.33, 0.46];
      j.lElbow = [-0.20, 0.06, 0.46]; j.rElbow = [0.20, 0.06, 0.46];
      j.lWrist = [-0.18, 0.05, 0.68]; j.rWrist = [0.18, 0.05, 0.68];
      readout = "Neutral Plank · 180° Line";
    }

    return { joints: j, readout };
  }

  class BiomechViewer {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.exerciseId = (opts && opts.exerciseId) || "squat";
      this.yaw = 0.62;    // 3/4 isometric default
      this.pitch = 0.22;
      this.playing = true;
      this.slowMo = false;
      this.phase = 0;
      this.lastTime = 0;
      this.rafId = null;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.onReadout = (opts && opts.onReadout) || null;
      this.destroyed = false;

      this._bindPointer();
      this._observeResize();
      this.resize();
      this._loop = this._loop.bind(this);
      this.rafId = requestAnimationFrame(this._loop);
    }

    _bindPointer() {
      const el = this.canvas;
      this._onDown = (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        }
      };
      this._onMove = (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.yaw += dx * 0.011;
        this.pitch = Math.max(-0.22, Math.min(0.85, this.pitch + dy * 0.008));
      };
      this._onUp = () => { this.dragging = false; };

      el.addEventListener("pointerdown", this._onDown);
      el.addEventListener("pointermove", this._onMove);
      el.addEventListener("pointerup", this._onUp);
      el.addEventListener("pointercancel", this._onUp);
    }

    _observeResize() {
      if (typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(this.canvas.parentElement || this.canvas);
      }
    }

    resize() {
      if (this.destroyed || !this.canvas) return;
      const rect = (this.canvas.parentElement || this.canvas).getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(200, Math.round(rect.height));
      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }
      this.w = w;
      this.h = h;
      this.dpr = dpr;
    }

    setExercise(id) {
      this.exerciseId = id;
    }

    setCamera(preset) {
      if (preset === "front") { this.yaw = 0.04; this.pitch = 0.14; }
      else if (preset === "side") { this.yaw = Math.PI / 2 - 0.06; this.pitch = 0.14; }
      else { this.yaw = 0.62; this.pitch = 0.22; }
    }

    togglePlay() {
      this.playing = !this.playing;
      return this.playing;
    }

    toggleSlowMo() {
      this.slowMo = !this.slowMo;
      return this.slowMo;
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._ro) this._ro.disconnect();
      if (this.canvas) {
        this.canvas.removeEventListener("pointerdown", this._onDown);
        this.canvas.removeEventListener("pointermove", this._onMove);
        this.canvas.removeEventListener("pointerup", this._onUp);
        this.canvas.removeEventListener("pointercancel", this._onUp);
      }
    }

    project(pt, cx, cy, scale) {
      // Center vertical around y=0.88
      const x0 = pt[0];
      const y0 = pt[1] - 0.85;
      const z0 = pt[2];

      const cyaw = Math.cos(this.yaw), syaw = Math.sin(this.yaw);
      const x1 = x0 * cyaw + z0 * syaw;
      const z1 = -x0 * syaw + z0 * cyaw;

      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;

      const camDist = 3.2;
      const persp = camDist / Math.max(0.6, camDist - z2);
      return {
        x: cx + x1 * scale * persp,
        y: cy - y2 * scale * persp,
        z: z2,
        persp
      };
    }

    _loop(ts) {
      if (this.destroyed) return;
      if (!this.lastTime) this.lastTime = ts;
      const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
      this.lastTime = ts;

      if (this.playing) {
        const speed = this.slowMo ? 0.18 : 0.40;
        this.phase = (this.phase + dt * speed) % 1;
      }

      this.draw();
      this.rafId = requestAnimationFrame(this._loop);
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx || !this.w) return;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.w, this.h);

      const cs = getComputedStyle(document.documentElement);
      const accent = (cs.getPropertyValue("--accent") || "#5EF2D6").trim();
      const accent2 = (cs.getPropertyValue("--accent-2") || "#7CB7FF").trim();

      const cx = this.w * 0.5;
      const cy = this.h * 0.53;
      const scale = Math.min(this.w, this.h) * 0.44;

      // 1. Perspective Floor Grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
      ctx.lineWidth = 1;
      for (let g = -1.0; g <= 1.01; g += 0.333) {
        const a = this.project([g, 0, -1.0], cx, cy, scale);
        const b = this.project([g, 0,  1.0], cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

        const c = this.project([-1.0, 0, g], cx, cy, scale);
        const d = this.project([ 1.0, 0, g], cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }

      // 2. Compute Articulated 3D Pose
      const { joints, readout } = computePose(this.exerciseId, this.phase);
      if (this.onReadout) this.onReadout(readout);

      const exInfo = global.PulseData.getExerciseById(this.exerciseId);
      const activeMuscles = new Set(exInfo ? exInfo.muscles : []);

      // Soft ground shadow under pelvis
      const sh = this.project([joints.pelvis[0], 0.005, joints.pelvis[2]], cx, cy, scale);
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.beginPath();
      ctx.ellipse(sh.x, sh.y, 34 * sh.persp, 11 * sh.persp, 0, 0, Math.PI * 2);
      ctx.fill();

      // Project all joints
      const proj = {};
      Object.keys(joints).forEach((k) => {
        proj[k] = this.project(joints[k], cx, cy, scale);
      });

      // Depth-sort limbs back-to-front (painter's algorithm)
      const sortedLimbs = LIMBS.map(([a, b, radius, muscle]) => ({
        a: proj[a],
        b: proj[b],
        radius,
        muscle,
        depth: (proj[a].z + proj[b].z) * 0.5
      })).sort((u, v) => u.depth - v.depth);

      // Draw volumetric capsules
      sortedLimbs.forEach((seg) => {
        const isActive = activeMuscles.has(seg.muscle);
        const w = seg.radius * ((seg.a.persp + seg.b.persp) * 0.5);

        ctx.lineCap = "round";
        // Outer glow for target muscle segments
        if (isActive) {
          ctx.strokeStyle = accent;
          ctx.globalAlpha = 0.26;
          ctx.lineWidth = w + 7;
          ctx.beginPath(); ctx.moveTo(seg.a.x, seg.a.y); ctx.lineTo(seg.b.x, seg.b.y); ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Capsule body
        ctx.strokeStyle = isActive ? accent : "rgba(218, 232, 248, 0.78)";
        ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(seg.a.x, seg.a.y); ctx.lineTo(seg.b.x, seg.b.y); ctx.stroke();

        // Inner highlight ridge
        ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
        ctx.lineWidth = Math.max(1.5, w * 0.22);
        ctx.beginPath(); ctx.moveTo(seg.a.x, seg.a.y); ctx.lineTo(seg.b.x, seg.b.y); ctx.stroke();
      });

      // Head sphere
      const hd = proj.head;
      const headR = 13.5 * hd.persp;
      const grad = ctx.createRadialGradient(hd.x - headR * 0.3, hd.y - headR * 0.3, 2, hd.x, hd.y, headR);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.55, accent2);
      grad.addColorStop(1, "rgba(24, 42, 68, 0.92)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hd.x, hd.y, headR, 0, Math.PI * 2);
      ctx.fill();

      // Articulated Joint Nodes
      ["lShoulder", "rShoulder", "lElbow", "rElbow", "pelvis", "lKnee", "rKnee", "lAnkle", "rAnkle"].forEach((k) => {
        const pt = proj[k];
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.6 * pt.persp, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }
  }

  global.PulseDiagram3D = {
    BiomechViewer
  };
})(window);
