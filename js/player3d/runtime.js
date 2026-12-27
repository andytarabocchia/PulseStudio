/** Lazy-loaded adapter bridging PULSE STUDIO UI and the WebGL 3D player. */
import { Library } from "./asset.js";
import { ExercisePlayer } from "./player.js";

const DATA_BASE = new URL("../../assets/3d", import.meta.url).href;
const sharedLibrary = new Library(DATA_BASE);

function getThemeAccent() {
  try {
    const cs = getComputedStyle(document.documentElement);
    const val = (cs.getPropertyValue("--accent") || "").trim();
    if (val) return val;
  } catch (_) {}
  return "#5EF2D6";
}

export async function mountModel3D(canvas, options) {
  const opts = options || {};
  let currentEx = opts.exercise;
  let currentSex = opts.sex === "female" ? "female" : "male";
  let currentSpeed = typeof opts.speed === "number" ? opts.speed : 0.75;
  let currentPlaying = opts.playing !== false;
  let currentCompare = opts.compare === "mistake" ? "mistake" : "good";
  let currentMistakeIdx = Number(opts.mistakeIdx) || 0;
  let currentMuscleIdx = Number(opts.muscleIdx) || 0;
  let disposed = false;

  const player = new ExercisePlayer(canvas, {
    library: sharedLibrary,
    data: DATA_BASE,
    accent: getThemeAccent(),
    background: null,
    speed: currentSpeed,
    onMuscle: (hit) => {
      if (disposed) return;
      const next = hit === currentMuscleIdx ? 0 : hit;
      currentMuscleIdx = next;
      player.select(next);
      opts.onMuscleSelect?.(next);
    }
  });

  if (!currentPlaying) player.pause();

  const applyFormState = () => {
    const mistakes = currentEx?.model3d?.mistakes || [];
    if (currentCompare === "mistake" && mistakes.length) {
      const idx = Math.max(0, Math.min(mistakes.length - 1, currentMistakeIdx));
      currentMistakeIdx = idx;
      player.compare(mistakes[idx], true);
    } else {
      player.compare(null, false);
    }
  };

  const loadCurrent = async () => {
    const m3d = currentEx?.model3d;
    if (!m3d || !m3d.clipId) throw new Error("No 3D clip mapped for exercise");
    const opacities = (m3d.muscles || []).map((m) => m.share);
    const loaded = await player.load(m3d.clipId, currentSex, opacities);
    if (!loaded || disposed) return false;
    player.speed = currentSpeed;
    if (currentPlaying) player.play();
    else player.pause();
    if (currentMuscleIdx > 0) player.select(currentMuscleIdx);
    if (currentCompare === "mistake") applyFormState();
    return true;
  };

  try {
    await loadCurrent();
  } catch (err) {
    disposed = true;
    player.dispose();
    throw err;
  }

  return {
    async loadExercise(exObj, state) {
      if (disposed) return false;
      currentEx = exObj;
      if (state) {
        if (state.sex) currentSex = state.sex === "female" ? "female" : "male";
        if (typeof state.speed === "number") currentSpeed = state.speed;
        if (typeof state.playing === "boolean") currentPlaying = state.playing;
        if (state.compare) currentCompare = state.compare === "mistake" ? "mistake" : "good";
        if (typeof state.mistakeIdx === "number") currentMistakeIdx = state.mistakeIdx;
        if (typeof state.muscleIdx === "number") currentMuscleIdx = state.muscleIdx;
      }
      return loadCurrent();
    },
    async setSex(sex) {
      if (disposed) return false;
      const next = sex === "female" ? "female" : "male";
      if (next === currentSex) return true;
      currentSex = next;
      return loadCurrent();
    },
    setSpeed(speed) {
      if (disposed) return;
      currentSpeed = speed;
      player.speed = speed;
    },
    togglePlay() {
      if (disposed) return false;
      currentPlaying = !currentPlaying;
      if (currentPlaying) player.play();
      else player.pause();
      return currentPlaying;
    },
    setPlaying(playing) {
      if (disposed) return;
      currentPlaying = Boolean(playing);
      if (currentPlaying) player.play();
      else player.pause();
    },
    setFormCompare(compare, mistakeIdx) {
      if (disposed) return;
      currentCompare = compare === "mistake" ? "mistake" : "good";
      if (typeof mistakeIdx === "number") currentMistakeIdx = mistakeIdx;
      applyFormState();
    },
    selectMuscle(index) {
      if (disposed) return;
      currentMuscleIdx = Number(index) || 0;
      player.select(currentMuscleIdx);
    },
    setCamera(preset) {
      if (disposed) return;
      player.setCameraPreset(preset);
    },
    zoomBy(dir) {
      if (disposed) return;
      player.zoomBy(dir === "in" ? 0.82 : 1.22);
    },
    resetView() {
      if (disposed) return;
      player.resetView();
    },
    refreshTheme() {
      if (disposed) return;
      player.setThemeAccent(getThemeAccent());
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      player.dispose();
    }
  };
}
