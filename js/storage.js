/* ==========================================================================
   PULSE STUDIO — Local-First Multi-Profile Storage, Body Stats & Backup Engine
   100% browser localStorage, per-profile isolated buckets, zero backend/PII.
   ========================================================================== */

(function (global) {
  "use strict";

  const META_KEY = "pulse_studio_os_v2_meta";
  const PROF_PREFIX = "pulse_studio_os_v2_prof_";
  const SCHEMA_VERSION = 3;

  let undoSnapshot = null;

  function todayKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function safeParse(str, fallback) {
    try {
      const val = JSON.parse(str);
      return val && typeof val === "object" ? val : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // --- Body Stats Unit Conversion Helpers (Strictly Lossless Metric Core) ---
  function ftInToCm(ft, inches) {
    const totalIn = (Number(ft) || 0) * 12 + (Number(inches) || 0);
    return totalIn > 0 ? Math.round(totalIn * 2.54 * 10) / 10 : null;
  }

  function cmToFtIn(cm) {
    if (!cm || cm <= 0) return { ft: "", inches: "" };
    const totalIn = Math.round(cm / 2.54);
    return { ft: Math.floor(totalIn / 12), inches: totalIn % 12 };
  }

  function lbToKg(lb) {
    const n = Number(lb);
    return n > 0 ? Math.round((n / 2.20462262) * 100) / 100 : null;
  }

  function kgToLb(kg) {
    if (!kg || kg <= 0) return "";
    return Math.round(kg * 2.20462262 * 10) / 10;
  }

  function formatHeight(bodyStats) {
    if (!bodyStats || !bodyStats.heightCm) return "Not added yet";
    if (bodyStats.unitSystem === "metric") return `${Math.round(bodyStats.heightCm)} cm`;
    const { ft, inches } = cmToFtIn(bodyStats.heightCm);
    return `${ft}' ${inches}"`;
  }

  function formatWeight(bodyStats) {
    if (!bodyStats || !bodyStats.weightKg) return "Not added yet";
    if (bodyStats.unitSystem === "metric") return `${Math.round(bodyStats.weightKg * 10) / 10} kg`;
    return `${kgToLb(bodyStats.weightKg)} lb`;
  }

  function suggestDailyProteinGrams(bodyStats, mode) {
    if (!bodyStats || !bodyStats.weightKg) return null;
    const lb = Math.round(bodyStats.weightKg * 2.20462262);
    const factor = mode === "youth" ? 0.55 : 0.75;
    return Math.max(45, Math.min(260, Math.round((lb * factor) / 5) * 5));
  }

  function loadMeta() {
    const raw = localStorage.getItem(META_KEY);
    const meta = safeParse(raw, null);
    if (!meta || !Array.isArray(meta.profiles)) {
      return {
        version: SCHEMA_VERSION,
        activeProfileId: null,
        profiles: [],
        lastBackupAt: null,
        iosTipDismissed: false
      };
    }
    return meta;
  }

  function saveMeta(meta) {
    meta.version = SCHEMA_VERSION;
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  }

  function createDefaultCustomWeeklyPlan(mode) {
    const isYouth = mode === "youth";
    const schedule = isYouth
      ? { Mon: "legs", Tue: "cardio", Wed: "upper", Thu: "recovery", Fri: "full", Sat: "cardio", Sun: "recovery" }
      : { Mon: "full", Tue: "cardio", Wed: "upper", Thu: "recovery", Fri: "legs", Sat: "cardio", Sun: "recovery" };
    const out = {};
    Object.keys(schedule).forEach((day) => {
      out[day] = { focus: schedule[day], items: [] };
    });
    return out;
  }

  function createDefaultProfileData(mode, coachPref, theme) {
    const isYouth = mode === "youth";
    const defaultWorkout = global.PulseData.getDefaultWorkoutForProfile(mode, coachPref);
    return {
      version: SCHEMA_VERSION,
      theme: theme || "glass",
      seasonOverride: "auto",
      lowPowerGlass: false,
      workoutMode: isYouth ? "3d" : "youtube", // "youtube" | "3d" | "favorites"
      focusOverride: "auto",                   // "auto" | "upper" | "legs" | "full" | "core" | "cardio" | "recovery"
      swapIndex: 0,
      repeatWeeklyPlan: true,
      musicMode: false,
      musicPlaylistUrl: "",
      ytApiKey: "",
      customWeeklyPlan: createDefaultCustomWeeklyPlan(mode),
      savedTemplates: [],
      selectedWorkoutId: defaultWorkout ? defaultWorkout.id : "tm-hiit-20",
      favorites: defaultWorkout ? [defaultWorkout.id] : [],
      customVideos: [],
      bodyStats: {
        unitSystem: "us", // "us" (ft/in, lb) | "metric" (cm, kg)
        heightCm: null,
        weightKg: null,
        updatedAt: null,
        history: []
      },
      devices: {
        permissionGranted: false,
        permissionGrantedAt: null,
        lastBluetoothName: null,
        lastBluetoothAt: null,
        lastAppleHealthImportAt: null,
        appleHealthSummary: {
          workoutsImported: 0,
          latestSteps: null,
          latestStepsDate: null,
          restingHr: null,
          lastAvgHr: null
        },
        hrSamples: []
      },
      checkins: {},
      sessions: [],
      prs: [],
      checklist: {
        items: deepClone(global.PulseData.DEFAULT_CHECKLIST),
        completedByDate: {}
      },
      macros: {
        targets: isYouth
          ? { protein: 95, carbs: 240, fat: 65 }
          : { protein: 140, carbs: 220, fat: 65 },
        logsByDate: {}
      },
      splitMixer: {
        mode: "split",
        swapOrder: false,
        activeExerciseId: "squat",
        completedIds: []
      },
      plan: {
        weeklyGoal: isYouth ? 4 : 5,
        days: deepClone(isYouth ? global.PulseData.DEFAULT_PLAN_YOUTH : global.PulseData.DEFAULT_PLAN_ADULT)
      }
    };
  }

  function loadProfileData(profileId, fallbackMode, fallbackCoach) {
    if (!profileId) return null;
    const raw = localStorage.getItem(PROF_PREFIX + profileId);
    const parsed = safeParse(raw, null);
    const base = createDefaultProfileData(fallbackMode || "adult", fallbackCoach || "mix", "glass");
    if (!parsed) return base;

    const mergedCustomWeek = createDefaultCustomWeeklyPlan(fallbackMode || "adult");
    if (parsed.customWeeklyPlan && typeof parsed.customWeeklyPlan === "object") {
      Object.keys(mergedCustomWeek).forEach((day) => {
        const entry = parsed.customWeeklyPlan[day];
        if (entry && typeof entry === "object") {
          mergedCustomWeek[day] = {
            focus: typeof entry.focus === "string" ? entry.focus : mergedCustomWeek[day].focus,
            items: Array.isArray(entry.items) ? entry.items : []
          };
        }
      });
    }

    return {
      ...base,
      ...parsed,
      workoutMode: ["youtube", "3d", "favorites"].includes(parsed.workoutMode)
        ? parsed.workoutMode
        : (parsed.workoutMode === "plan" ? "favorites" : base.workoutMode),
      focusOverride: typeof parsed.focusOverride === "string" ? parsed.focusOverride : "auto",
      swapIndex: Number.isFinite(Number(parsed.swapIndex)) ? Number(parsed.swapIndex) : 0,
      repeatWeeklyPlan: typeof parsed.repeatWeeklyPlan === "boolean" ? parsed.repeatWeeklyPlan : true,
      musicMode: Boolean(parsed.musicMode),
      musicPlaylistUrl: typeof parsed.musicPlaylistUrl === "string" ? parsed.musicPlaylistUrl : "",
      ytApiKey: typeof parsed.ytApiKey === "string" ? parsed.ytApiKey : "",
      customWeeklyPlan: mergedCustomWeek,
      savedTemplates: Array.isArray(parsed.savedTemplates) ? parsed.savedTemplates : [],
      bodyStats: {
        ...base.bodyStats,
        ...(parsed.bodyStats || {}),
        history: Array.isArray(parsed.bodyStats?.history) ? parsed.bodyStats.history : []
      },
      devices: {
        ...base.devices,
        ...(parsed.devices || {}),
        appleHealthSummary: {
          ...base.devices.appleHealthSummary,
          ...(parsed.devices?.appleHealthSummary || {})
        },
        hrSamples: Array.isArray(parsed.devices?.hrSamples) ? parsed.devices.hrSamples : []
      },
      customVideos: Array.isArray(parsed.customVideos) ? parsed.customVideos : [],
      checklist: {
        items: Array.isArray(parsed.checklist?.items) ? parsed.checklist.items : base.checklist.items,
        completedByDate: parsed.checklist?.completedByDate || {}
      },
      macros: {
        targets: { ...base.macros.targets, ...(parsed.macros?.targets || {}) },
        logsByDate: parsed.macros?.logsByDate || {}
      },
      splitMixer: { ...base.splitMixer, ...(parsed.splitMixer || {}) },
      plan: {
        weeklyGoal: parsed.plan?.weeklyGoal || base.plan.weeklyGoal,
        days: { ...base.plan.days, ...(parsed.plan?.days || {}) }
      },
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      prs: Array.isArray(parsed.prs) ? parsed.prs : [],
      checkins: parsed.checkins || {}
    };
  }

  function saveProfileData(profileId, data) {
    if (!profileId || !data) return;
    data.version = SCHEMA_VERSION;
    localStorage.setItem(PROF_PREFIX + profileId, JSON.stringify(data));
  }

  function createProfile({ mode, displayName, coachPref, theme }) {
    const meta = loadMeta();
    const cleanMode = mode === "youth" ? "youth" : "adult";
    const cleanCoach = ["male", "female", "mix"].includes(coachPref) ? coachPref : "mix";
    const cleanTheme = ["glass", "night", "calm"].includes(theme) ? theme : "glass";
    const trimmed = String(displayName || "").trim().slice(0, 28);
    const label = trimmed || (cleanMode === "youth" ? "Youth Athlete" : "Adult Athlete");

    const id = uid("prof");
    const entry = {
      id,
      mode: cleanMode,
      displayName: label,
      customName: Boolean(trimmed),
      coachPref: cleanCoach,
      createdAt: new Date().toISOString()
    };

    meta.profiles.push(entry);
    meta.activeProfileId = id;
    saveMeta(meta);

    const data = createDefaultProfileData(cleanMode, cleanCoach, cleanTheme);
    saveProfileData(id, data);
    return { meta, profileMeta: entry, profileData: data };
  }

  function updateProfileMeta(profileId, updates) {
    const meta = loadMeta();
    const idx = meta.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) return meta;
    const curr = meta.profiles[idx];
    const nextMode = updates.mode === "youth" ? "youth" : (updates.mode === "adult" ? "adult" : curr.mode);
    const nextCoach = ["male", "female", "mix"].includes(updates.coachPref) ? updates.coachPref : curr.coachPref;
    let nextName = curr.displayName;
    if (typeof updates.displayName === "string") {
      const t = updates.displayName.trim().slice(0, 28);
      nextName = t || (nextMode === "youth" ? "Youth Athlete" : "Adult Athlete");
    }
    meta.profiles[idx] = {
      ...curr,
      mode: nextMode,
      coachPref: nextCoach,
      displayName: nextName
    };
    saveMeta(meta);
    return meta;
  }

  function setActiveProfile(profileId) {
    const meta = loadMeta();
    if (!meta.profiles.some((p) => p.id === profileId)) return meta;
    meta.activeProfileId = profileId;
    saveMeta(meta);
    return meta;
  }

  function deleteProfile(profileId) {
    const meta = loadMeta();
    if (meta.profiles.length <= 1) return false;
    meta.profiles = meta.profiles.filter((p) => p.id !== profileId);
    if (meta.activeProfileId === profileId) {
      meta.activeProfileId = meta.profiles[0]?.id || null;
    }
    saveMeta(meta);
    localStorage.removeItem(PROF_PREFIX + profileId);
    return true;
  }

  function resetCurrentProfile(profileId) {
    const meta = loadMeta();
    const p = meta.profiles.find((x) => x.id === profileId);
    if (!p) return null;
    const fresh = createDefaultProfileData(p.mode, p.coachPref, "glass");
    saveProfileData(profileId, fresh);
    return fresh;
  }

  function resetAllDeviceProfiles() {
    const meta = loadMeta();
    meta.profiles.forEach((p) => localStorage.removeItem(PROF_PREFIX + p.id));
    localStorage.removeItem(META_KEY);
    undoSnapshot = null;
  }

  // --- 1-Tap Undo Stack ---
  function captureUndo(label) {
    const meta = loadMeta();
    const buckets = {};
    meta.profiles.forEach((p) => {
      const raw = localStorage.getItem(PROF_PREFIX + p.id);
      if (raw !== null) buckets[p.id] = raw;
    });
    undoSnapshot = {
      label: label || "Action saved",
      metaRaw: localStorage.getItem(META_KEY),
      buckets
    };
    return undoSnapshot;
  }

  function performUndo() {
    if (!undoSnapshot) return false;
    const currentMeta = loadMeta();
    currentMeta.profiles.forEach((p) => localStorage.removeItem(PROF_PREFIX + p.id));
    if (undoSnapshot.metaRaw !== null) {
      localStorage.setItem(META_KEY, undoSnapshot.metaRaw);
    } else {
      localStorage.removeItem(META_KEY);
    }
    Object.keys(undoSnapshot.buckets).forEach((id) => {
      localStorage.setItem(PROF_PREFIX + id, undoSnapshot.buckets[id]);
    });
    undoSnapshot = null;
    return true;
  }

  function hasUndo() {
    return Boolean(undoSnapshot);
  }

  // --- Backup & Export (JSON & CSV) ---
  function exportBackupJSON() {
    const meta = loadMeta();
    const profilesData = {};
    meta.profiles.forEach((p) => {
      profilesData[p.id] = loadProfileData(p.id, p.mode, p.coachPref);
    });
    const nowIso = new Date().toISOString();
    meta.lastBackupAt = nowIso;
    saveMeta(meta);

    return {
      app: "PULSE STUDIO — Athlete OS",
      schemaVersion: SCHEMA_VERSION,
      exportedAt: nowIso,
      privacy: "Local device backup only. Contains zero cloud identifiers.",
      meta,
      profilesData
    };
  }

  function csvEscape(val) {
    const s = String(val == null ? "" : val);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function exportSessionsCSV(profileData) {
    const header = ["date", "timestamp", "title", "category", "minutes", "rpe", "avgHr", "peakHr", "source", "muscles", "notes"];
    const rows = [header.join(",")];
    const sessions = (profileData && Array.isArray(profileData.sessions)) ? profileData.sessions : [];
    sessions.forEach((s) => {
      rows.push([
        csvEscape(s.date),
        csvEscape(s.timestamp),
        csvEscape(s.title),
        csvEscape(s.category),
        csvEscape(s.minutes),
        csvEscape(s.rpe),
        csvEscape(s.avgHr || ""),
        csvEscape(s.peakHr || ""),
        csvEscape(s.source || "pulse"),
        csvEscape(Array.isArray(s.muscles) ? s.muscles.join(";") : ""),
        csvEscape(s.notes || "")
      ].join(","));
    });
    return rows.join("\n");
  }

  function parseCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") { out.push(cur); cur = ""; }
        else cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function importBackupText(rawText, fileName) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) throw new Error("The selected file is empty.");

    // JSON Backup Restore
    if (trimmed.startsWith("{") || (fileName && fileName.toLowerCase().endsWith(".json"))) {
      const payload = JSON.parse(trimmed);
      if (payload.meta && Array.isArray(payload.meta.profiles) && payload.profilesData) {
        captureUndo("Restored backup file");
        const oldMeta = loadMeta();
        oldMeta.profiles.forEach((p) => localStorage.removeItem(PROF_PREFIX + p.id));
        const nextMeta = {
          version: SCHEMA_VERSION,
          activeProfileId: payload.meta.activeProfileId || payload.meta.profiles[0]?.id || null,
          profiles: payload.meta.profiles,
          lastBackupAt: payload.exportedAt || new Date().toISOString(),
          iosTipDismissed: Boolean(payload.meta.iosTipDismissed)
        };
        saveMeta(nextMeta);
        nextMeta.profiles.forEach((p) => {
          const pData = payload.profilesData[p.id] || createDefaultProfileData(p.mode, p.coachPref, "glass");
          saveProfileData(p.id, pData);
        });
        return { type: "json", count: nextMeta.profiles.length };
      }
      if (Array.isArray(payload.sessions)) {
        const meta = loadMeta();
        if (!meta.activeProfileId) throw new Error("Create a profile first before importing single-profile data.");
        captureUndo("Restored profile backup");
        const activeMeta = meta.profiles.find((p) => p.id === meta.activeProfileId);
        const current = loadProfileData(meta.activeProfileId, activeMeta?.mode, activeMeta?.coachPref);
        saveProfileData(meta.activeProfileId, { ...current, ...payload });
        return { type: "json-profile", count: payload.sessions.length };
      }
      throw new Error("We didn't recognize that backup file. Please choose a PULSE STUDIO JSON backup.");
    }

    // CSV Workout Log Import into Active Profile
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) throw new Error("This CSV file needs a header row and at least one workout row.");
    const headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
    const idxTitle = headers.findIndex((h) => h === "title" || h === "workout" || h === "activity");
    const idxDate = headers.findIndex((h) => h === "date" || h === "day");
    const idxMin = headers.findIndex((h) => h === "minutes" || h === "duration" || h === "duration_min");
    const idxRpe = headers.findIndex((h) => h === "rpe" || h === "effort");
    const idxCat = headers.indexOf("category");
    const idxMus = headers.indexOf("muscles");
    const idxNotes = headers.indexOf("notes");
    const idxTs = headers.indexOf("timestamp");
    const idxHr = headers.findIndex((h) => h === "avghr" || h === "avg_hr" || h === "heart_rate");

    if (idxTitle === -1 && idxDate === -1) {
      throw new Error("CSV file needs a 'date' or 'title' column.");
    }

    const meta = loadMeta();
    if (!meta.activeProfileId) throw new Error("Create a profile first before importing workout logs.");
    captureUndo("Imported CSV workout logs");

    const activeMeta = meta.profiles.find((p) => p.id === meta.activeProfileId);
    const data = loadProfileData(meta.activeProfileId, activeMeta?.mode, activeMeta?.coachPref);
    let imported = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      const dateVal = (idxDate >= 0 && cols[idxDate]) ? cols[idxDate].trim().slice(0, 10) : todayKey();
      const tsVal = (idxTs >= 0 && cols[idxTs]) ? cols[idxTs].trim() : new Date(dateVal + "T12:00:00").toISOString();
      const titleVal = (idxTitle >= 0 && cols[idxTitle]) ? cols[idxTitle].trim() : "Imported Workout";
      const minVal = Math.max(5, Math.min(240, parseInt(cols[idxMin], 10) || 25));
      const rpeVal = Math.max(1, Math.min(10, parseInt(cols[idxRpe], 10) || 7));
      const catVal = (idxCat >= 0 && cols[idxCat]) ? cols[idxCat].trim() : "strength";
      const musRaw = (idxMus >= 0 && cols[idxMus]) ? cols[idxMus].trim() : "quads;core";
      const muscles = musRaw.split(/[;|]/).map((m) => m.trim()).filter((m) => global.PulseData.MUSCLES[m]);
      const notes = (idxNotes >= 0 && cols[idxNotes]) ? cols[idxNotes].trim() : "";
      const avgHr = (idxHr >= 0 && cols[idxHr]) ? (parseInt(cols[idxHr], 10) || null) : null;

      data.sessions.unshift({
        id: uid("sess"),
        date: /^\d{4}-\d{2}-\d{2}$/.test(dateVal) ? dateVal : todayKey(),
        timestamp: isNaN(Date.parse(tsVal)) ? new Date().toISOString() : tsVal,
        title: titleVal,
        workoutId: null,
        category: catVal,
        minutes: minVal,
        rpe: rpeVal,
        avgHr,
        source: "csv_import",
        muscles: muscles.length ? muscles : ["quads", "core"],
        notes
      });
      imported++;
    }

    saveProfileData(meta.activeProfileId, data);
    return { type: "csv", count: imported };
  }

  function formatRelativeBackup(isoStr) {
    if (!isoStr) return "Never";
    const ts = Date.parse(isoStr);
    if (isNaN(ts)) return "Never";
    const diffMs = Date.now() - ts;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
    return new Date(ts).toLocaleDateString();
  }

  global.PulseStorage = {
    todayKey,
    uid,
    ftInToCm,
    cmToFtIn,
    lbToKg,
    kgToLb,
    formatHeight,
    formatWeight,
    suggestDailyProteinGrams,
    loadMeta,
    saveMeta,
    loadProfileData,
    saveProfileData,
    createProfile,
    updateProfileMeta,
    setActiveProfile,
    deleteProfile,
    resetCurrentProfile,
    resetAllDeviceProfiles,
    captureUndo,
    performUndo,
    hasUndo,
    exportBackupJSON,
    exportSessionsCSV,
    importBackupText,
    formatRelativeBackup
  };
})(window);
