/* ==========================================================================
   PULSE STUDIO — Streamlined Athlete OS Controller
   Fewer clicks, scannable hierarchy, 44–56px touch targets, 100% localStorage.
   ========================================================================== */

(function () {
  "use strict";

  // ==========================================================================
  // RELEASE METADATA RULE:
  // Bump APP_VERSION (patch: v1.0.2, v1.0.3, ...) and update LAST_BUILD_AT
  // on EVERY commit/update to PULSE STUDIO. Keep these as the single source.
  // ==========================================================================
  const APP_VERSION = "v1.0.1";
  const LAST_BUILD_AT = "Dec 31, 2026 1:38 PM ET";
  window.PULSE_BUILD = Object.freeze({ APP_VERSION, LAST_BUILD_AT });

  const D = window.PulseData;
  const S = window.PulseStorage;
  const BM = window.PulseBodyMap;
  const D3 = window.PulseDiagram3D;
  const DEV = window.PulseDevices;
  const GUIDE = window.PulseGuide;

  const ui = {
    view: "home",           // 'home' | 'tools'
    toolsTab: "recovery",   // 'recovery' | 'log' | 'nutrition' | 'devices' | 'settings'
    selectedDay: null,      // null = today's weekday ('Mon'..'Sun')
    dayPanelOpen: false,    // expanded day workout card panel beneath 7-day strip
    lastBrowseMode: null,   // remembers 'youtube' | '3d' when switching back from Favorites
    prefsOpen: false,
    guidedActive: false,    // active 3D Guided timer session
    active3DSessionId: null,// active GUIDED_3D_SESSIONS id
    fillScreen: false,      // Pulse Studio Fill Screen mode (keeps Wake Lock active)
    browseDuration: "all",  // 'all' | 5 | 10 | 15 | 20 | 30 | 45 | 60
    browseType: "all",      // 'all' | 'treadmill' | 'strength' | 'hiit' | 'core' | 'boxing' | 'mobility'
    browse3dDuration: "all",
    browse3dType: "all",
    favDuration: "all",
    favType: "all",
    addCustomOpen: false,
    ytApiBusy: false,
    ytApiError: "",
    ytApiResults: [],
    previewWorkoutId: null,
    activeWorkoutId: null,
    ytStartOffset: 0,
    ytPlayer: null,
    ytPreviewPlayer: null,
    ytApiLoading: false,
    recoveryTab: "map",     // 'map' | 'devices'
    logTab: "workout",      // 'workout' | 'lift'
    logEffort: 7,           // 4 Easy | 7 Moderate | 9 Hard
    selectedMuscle: "quads",
    playerActive: false,
    youthTab: "3d",         // '3d' | 'video'
    timerRunning: false,
    timerSeconds: 0,
    timerInterval: null,
    wakeLock: null,
    manualWakeLock: false,
    workoutFilterCat: "all",
    workoutFilterCoach: "pref",
    workoutFilterChannel: "all",
    workoutSearch: "",
    workoutFiltersOpen: false,
    ytImportBusy: false,
    ytImportStatus: "",
    customMacroOpen: false,
    selectedHeatDate: null,
    onboardingMode: "first",
    obDraft: { mode: "adult", coachPref: "mix", theme: "glass" },
    undoTimer: null,
    viewer3D: null,
    viewerSex: null,
    viewerSpeed: 0.75,
    viewerPlaying: true,
    viewerCompare: "good",
    viewerMistakeIdx: 0,
    viewerMuscleIdx: 0,
    viewerEngine: "loading",
    viewerFallbackReason: "",
    viewerShowPills: false
  };

  let meta = null;
  let profileMeta = null;
  let profileData = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ytThumb(ytId) {
    return `https://img.youtube.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`;
  }

  function sanitizeExternalUrl(raw) {
    const t = String(raw || "").trim();
    if (!t) return "";
    try {
      const u = new URL(t);
      if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    } catch (_) {}
    return "";
  }

  // ---------- Music Mode & YouTube IFrame Embed / Timestamp Manager ----------
  function ensureYouTubeIframeAPI() {
    if (window.YT && window.YT.Player) return;
    if (ui.ytApiLoading) return;
    ui.ytApiLoading = true;
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      attachYouTubePlayers();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }

  function buildYouTubeEmbedUrl(ytId, opts) {
    const o = opts || {};
    const musicOn = Boolean(o.musicMode);
    const startSec = Math.max(0, Math.floor(Number(o.startSec) || 0));
    const params = new URLSearchParams();
    params.set("rel", "0");
    params.set("modestbranding", "1");
    params.set("playsinline", "1");
    params.set("enablejsapi", "1");
    params.set("fs", "0");
    if (window.location && window.location.origin && window.location.origin !== "null") {
      params.set("origin", window.location.origin);
    }
    params.set("autoplay", o.autoplay ? "1" : "0");
    if (startSec > 0) params.set("start", String(startSec));
    if (musicOn) {
      params.set("mute", "1");
      params.set("cc_load_policy", "1");
      params.set("cc_lang_pref", "en");
    } else {
      params.set("mute", "0");
    }
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?${params.toString()}`;
  }

  function destroyYouTubePlayerHandles() {
    if (ui.ytPlayer) { try { ui.ytPlayer.destroy(); } catch (_) {} ui.ytPlayer = null; }
    if (ui.ytPreviewPlayer) { try { ui.ytPreviewPlayer.destroy(); } catch (_) {} ui.ytPreviewPlayer = null; }
  }

  function attachYouTubePlayers() {
    if (!window.YT || !window.YT.Player) return;
    const activeIframe = document.getElementById("active-yt-iframe");
    if (activeIframe && !activeIframe.dataset.ytAttached) {
      activeIframe.dataset.ytAttached = "1";
      try {
        ui.ytPlayer = new window.YT.Player("active-yt-iframe", { events: {} });
      } catch (_) {}
    }
    const previewIframe = document.getElementById("preview-yt-iframe");
    if (previewIframe && !previewIframe.dataset.ytAttached) {
      previewIframe.dataset.ytAttached = "1";
      try {
        ui.ytPreviewPlayer = new window.YT.Player("preview-yt-iframe", { events: {} });
      } catch (_) {}
    }
  }

  function getLiveYouTubeTimestamp(isPreview) {
    const handle = isPreview ? ui.ytPreviewPlayer : ui.ytPlayer;
    try {
      if (handle && typeof handle.getCurrentTime === "function") {
        const cur = Number(handle.getCurrentTime());
        if (Number.isFinite(cur) && cur > 0) return Math.floor(cur);
      }
    } catch (_) {}
    if (isPreview) return Math.max(0, Math.floor(ui.ytStartOffset || 0));
    return Math.max(0, Math.floor((ui.ytStartOffset || 0) + (ui.timerSeconds || 0)));
  }

  function renderMusicModeControlsHTML(context) {
    const musicOn = Boolean(profileData && profileData.musicMode);
    const playlistUrl = sanitizeExternalUrl(profileData && profileData.musicPlaylistUrl);
    return `
      <div class="music-mode-panel">
        <div class="music-mode-row">
          <button type="button" class="music-mode-btn${musicOn ? " active" : ""}" data-toggle-music-mode="${context}" aria-pressed="${musicOn ? "true" : "false"}">
            <span aria-hidden="true">🎵</span>
            <span>Music Mode: ${musicOn ? "ON" : "OFF"}</span>
          </button>
          ${playlistUrl ? `
            <a href="${esc(playlistUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary music-playlist-link">
              ▶ Open YouTube Music
            </a>
          ` : `
            <a href="https://music.youtube.com" target="_blank" rel="noopener noreferrer" class="btn-ghost music-playlist-link">
              🎵 YouTube Music
            </a>
          `}
        </div>
        ${musicOn ? `
          <div class="music-mode-badge" role="status">
            Video muted • Captions ON — play YouTube Music in background <span style="opacity:0.78;">(captions require video caption support)</span>
          </div>
        ` : ""}
      </div>
    `;
  }

  function fallbackPosterSvg(title) {
    const clean = esc(title || "PULSE STUDIO").slice(0, 34);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0C192E"/><stop offset="100%" stop-color="#1A3A5A"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><path d="M120 190 H245 L278 132 L318 240 L356 164 L384 190 H520" fill="none" stroke="#5EF2D6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><text x="320" y="298" fill="#E8F1FC" font-family="system-ui,sans-serif" font-size="22" font-weight="700" text-anchor="middle">${clean}</text></svg>`
    )}`;
  }

  function formatTimer(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  }

  function refreshStore() {
    meta = S.loadMeta();
    profileMeta = meta.profiles.find((p) => p.id === meta.activeProfileId) || meta.profiles[0] || null;
    if (profileMeta) {
      if (meta.activeProfileId !== profileMeta.id) {
        meta.activeProfileId = profileMeta.id;
        S.saveMeta(meta);
      }
      profileData = S.loadProfileData(profileMeta.id, profileMeta.mode, profileMeta.coachPref);
    } else {
      profileData = null;
    }
  }

  function persistProfile() {
    if (profileMeta && profileData) S.saveProfileData(profileMeta.id, profileData);
  }

  function triggerDownload(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function runJSONBackupExport() {
    const bundle = S.exportBackupJSON();
    refreshStore();
    triggerDownload(`pulse-studio-backup-${S.todayKey()}.json`, JSON.stringify(bundle, null, 2), "application/json");
    renderAll();
    showUndo("Backup saved to your device");
  }

  // ---------- 1-Tap Undo & Notice Toast ----------
  function showNotice(message) {
    const toast = document.getElementById("undo-toast");
    const msgEl = document.getElementById("undo-message");
    const btnEl = document.getElementById("undo-action-btn");
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    if (btnEl) btnEl.hidden = true;
    toast.hidden = false;
    clearTimeout(ui.undoTimer);
    ui.undoTimer = setTimeout(() => { toast.hidden = true; }, 5500);
  }

  function showUndo(message) {
    const toast = document.getElementById("undo-toast");
    const msgEl = document.getElementById("undo-message");
    const btnEl = document.getElementById("undo-action-btn");
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    btnEl.hidden = !S.hasUndo();
    toast.hidden = false;
    clearTimeout(ui.undoTimer);
    ui.undoTimer = setTimeout(() => { toast.hidden = true; }, 8000);
  }

  function mutateWithUndo(label, fn) {
    S.captureUndo(label);
    fn();
    persistProfile();
    renderAll();
    showUndo(label);
  }

  // ---------- Guide Modal ----------
  function openGuideModal(focusSectionId) {
    const modal = document.getElementById("guide-modal");
    const body = document.getElementById("guide-modal-body");
    if (!modal || !body) return;
    body.innerHTML = GUIDE.renderGuideModalBodyHTML(focusSectionId);
    modal.hidden = false;
  }

  function closeGuideModal() {
    const modal = document.getElementById("guide-modal");
    if (modal) modal.hidden = true;
  }

  // ---------- Theme & Seasonal Engine ----------
  function applyTheme(theme, seasonOverride, lowPowerGlass) {
    const t = ["glass", "night", "calm"].includes(theme) ? theme : "glass";
    const sOverride = seasonOverride || "auto";
    const season = sOverride === "auto" ? D.getAutoSeason() : sOverride;

    const root = document.documentElement;
    root.dataset.theme = t;
    root.dataset.season = season;
    root.dataset.lowPower = lowPowerGlass ? "true" : "false";

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", t === "calm" ? "#F7F4EE" : (t === "night" ? "#0D0F14" : "#081222"));
    }

    document.querySelectorAll("#header-theme-toggle [data-theme-pick]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themePick === t);
      btn.setAttribute("aria-pressed", btn.dataset.themePick === t ? "true" : "false");
    });
  }

  function checkIOSSafariTip() {
    const tip = document.getElementById("ios-pwa-tip");
    if (!tip) return;
    const ua = navigator.userAgent || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    tip.hidden = !(isIOS && isSafari && !isStandalone && !(meta && meta.iosTipDismissed));
  }

  // ---------- Readiness Computation ----------
  function computeReadiness() {
    const today = S.todayKey();
    const checkin = profileData.checkins[today] || null;
    const sleep = checkin ? checkin.sleep : 3;
    const energy = checkin ? checkin.energy : 3;
    const soreness = checkin ? checkin.soreness : 3;

    const now = Date.now();
    let weightedLoad = 0;
    let recentCount = 0;
    profileData.sessions.forEach((s) => {
      const ts = Date.parse(s.timestamp || (s.date + "T12:00:00"));
      if (isNaN(ts)) return;
      const hrs = (now - ts) / 3600000;
      if (hrs < -1 || hrs > 72) return;
      const w = hrs <= 24 ? 1.0 : (hrs <= 48 ? 0.6 : 0.3);
      weightedLoad += (Number(s.minutes) || 20) * (Number(s.rpe) || 6) * w;
      recentCount++;
    });

    const subjective = Math.round(22 + ((sleep + energy + soreness - 3) / 9) * 78);
    const loadPenalty = Math.min(22, Math.max(0, Math.round((weightedLoad - 160) / 22)));
    const score = Math.max(15, Math.min(100, subjective - loadPenalty));

    let label = "Ready", badgeClass = "good", headline = "Ready for your workout";
    if (score >= 82) { label = "Peak"; badgeClass = "good"; headline = "Primed for high output"; }
    else if (score < 48) { label = "Recover"; badgeClass = "danger"; headline = "Light day or stretch"; }
    else if (score < 66) { label = "Steady"; badgeClass = "warn"; headline = "Keep pace controlled"; }

    return { score, label, badgeClass, headline, checkedIn: Boolean(checkin), sleep, energy, soreness, recentCount, loadPenalty };
  }

  // ---------- Consistency Computation ----------
  function computeConsistency() {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const todayStr = S.todayKey(today);

    const byDate = {};
    profileData.sessions.forEach((s) => {
      if (!s.date) return;
      if (!byDate[s.date]) byDate[s.date] = { count: 0, minutes: 0, maxRpe: 0, titles: [] };
      byDate[s.date].count += 1;
      byDate[s.date].minutes += Number(s.minutes) || 20;
      byDate[s.date].maxRpe = Math.max(byDate[s.date].maxRpe, Number(s.rpe) || 6);
      byDate[s.date].titles.push(s.title);
    });

    const endSat = new Date(today);
    endSat.setDate(today.getDate() + (6 - today.getDay()));
    const startSun = new Date(endSat);
    startSun.setDate(endSat.getDate() - (53 * 7 - 1));

    const cells = [];
    const monthHeaders = [];
    let lastMonth = -1;
    let totalYearSessions = 0;

    for (let i = 0; i < 53 * 7; i++) {
      const d = new Date(startSun);
      d.setDate(startSun.getDate() + i);
      const key = S.todayKey(d);
      const isFuture = d > today;
      const entry = byDate[key] || null;

      let level = 0;
      if (entry && !isFuture) {
        totalYearSessions += entry.count;
        if (entry.count >= 2 || entry.minutes >= 40) level = 3;
        else if (entry.minutes >= 20 || entry.maxRpe >= 6) level = 2;
        else level = 1;
      }

      if (i % 7 === 0) {
        const m = d.getMonth();
        if (m !== lastMonth) {
          monthHeaders.push({ weekIdx: Math.floor(i / 7), label: d.toLocaleString("en-US", { month: "short" }) });
          lastMonth = m;
        }
      }
      cells.push({ date: key, isToday: key === todayStr, isFuture, level, entry });
    }

    const dayOfWeek = (today.getDay() + 6) % 7;
    const mon = new Date(today);
    mon.setDate(today.getDate() - dayOfWeek);
    let weekSessions = 0;
    for (let dOff = 0; dOff < 7; dOff++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + dOff);
      const e = byDate[S.todayKey(d)];
      if (e) weekSessions += e.count;
    }
    const goal = Math.max(1, Number(profileData.plan?.weeklyGoal) || 5);
    const adherencePct = Math.min(100, Math.round((weekSessions / goal) * 100));

    let streak = 0;
    const probe = new Date(today);
    if (!byDate[S.todayKey(probe)]) probe.setDate(probe.getDate() - 1);
    while (byDate[S.todayKey(probe)]) {
      streak++;
      probe.setDate(probe.getDate() - 1);
      if (streak > 365) break;
    }

    return { cells, monthHeaders, weekSessions, goal, adherencePct, streak, totalYearSessions, byDate };
  }

  // ---------- Screen Wake Lock & Timer ----------
  function shouldKeepAwake() {
    return Boolean(ui.manualWakeLock || ui.timerRunning);
  }

  function syncWakeLockButtons() {
    const locked = Boolean(ui.manualWakeLock);
    const active = Boolean(ui.manualWakeLock || (ui.timerRunning && ui.wakeLock && !ui.wakeLock.released));
    const labelText = locked ? "Screen Awake ON" : "Keep Awake";
    const ariaText = locked ? "Screen Awake ON — tap to unlock" : "Keep Screen Awake";
    document.querySelectorAll("[data-toggle-wake-lock]").forEach((btn) => {
      btn.classList.toggle("active", locked);
      btn.classList.toggle("auto-active", !locked && active);
      btn.setAttribute("aria-pressed", locked ? "true" : "false");
      btn.setAttribute("aria-label", ariaText);
      btn.title = ariaText;
      const lbl = btn.querySelector(".wake-lock-label");
      if (lbl) lbl.textContent = labelText;
      else btn.textContent = `☀ ${labelText}`;
    });
  }

  async function requestWakeLock(userInitiated) {
    try {
      if (!("wakeLock" in navigator) || !navigator.wakeLock) {
        if (userInitiated) {
          ui.manualWakeLock = false;
          syncWakeLockButtons();
          showNotice("Screen Awake not supported here — Auto-Lock applies.");
        }
        return false;
      }
      if (document.visibilityState !== "visible") return false;
      if (ui.wakeLock && !ui.wakeLock.released) {
        syncWakeLockButtons();
        return true;
      }
      const sentinel = await navigator.wakeLock.request("screen");
      ui.wakeLock = sentinel;
      sentinel.addEventListener("release", () => {
        if (ui.wakeLock === sentinel) ui.wakeLock = null;
        syncWakeLockButtons();
      });
      syncWakeLockButtons();
      return true;
    } catch (_) {
      if (userInitiated) {
        ui.manualWakeLock = false;
        syncWakeLockButtons();
        showNotice("Screen Awake blocked (check Low Power Mode).");
      }
      return false;
    }
  }

  function releaseWakeLock() {
    const sentinel = ui.wakeLock;
    ui.wakeLock = null;
    if (sentinel && !sentinel.released) {
      try { sentinel.release().catch(() => {}); } catch (_) {}
    }
    syncWakeLockButtons();
  }

  function syncWakeLock(userInitiated) {
    if (shouldKeepAwake()) {
      void requestWakeLock(Boolean(userInitiated));
    } else {
      releaseWakeLock();
    }
  }

  function stopTimer() {
    ui.timerRunning = false;
    if (ui.timerInterval) { clearInterval(ui.timerInterval); ui.timerInterval = null; }
    syncWakeLock(false);
  }

  function startTimer() {
    if (ui.timerInterval) { clearInterval(ui.timerInterval); ui.timerInterval = null; }
    ui.timerRunning = true;
    syncWakeLock(false);
    ui.timerInterval = setInterval(() => {
      ui.timerSeconds++;
      const el = document.getElementById("live-timer-clock");
      if (el) el.textContent = formatTimer(ui.timerSeconds);
    }, 1000);
  }

  function logSessionRecord(record, undoLabel) {
    mutateWithUndo(undoLabel || `Logged "${record.title}"`, () => {
      const dateStr = record.date || S.todayKey();
      const btSnap = DEV.getBluetoothSnapshot();
      const avgHr = record.avgHr || (btSnap.connected && btSnap.avgBpm ? btSnap.avgBpm : null);
      const peakHr = record.peakHr || (btSnap.connected && btSnap.peakBpm ? btSnap.peakBpm : null);

      profileData.sessions.unshift({
        id: S.uid("sess"),
        date: dateStr,
        timestamp: record.timestamp || new Date().toISOString(),
        title: record.title,
        workoutId: record.workoutId || null,
        category: record.category || "strength",
        minutes: Math.max(5, Math.min(240, Number(record.minutes) || 20)),
        rpe: Math.max(1, Math.min(10, Number(record.rpe) || 7)),
        avgHr,
        peakHr,
        source: record.source || (avgHr && btSnap.connected ? "bluetooth" : "pulse"),
        muscles: Array.isArray(record.muscles) && record.muscles.length ? record.muscles : ["quads", "core"],
        notes: record.notes || ""
      });

      if (dateStr === S.todayKey()) {
        const done = new Set(profileData.checklist.completedByDate[dateStr] || []);
        const workoutHab = profileData.checklist.items.find((i) => i.id === "hab_workout" || /workout/i.test(i.label));
        if (workoutHab) {
          done.add(workoutHab.id);
          profileData.checklist.completedByDate[dateStr] = Array.from(done);
        }
      }
    });
  }

  // ---------- 3D Diagram Lifecycle ----------
  function getActiveViewerSex() {
    if (ui.viewerSex === "male" || ui.viewerSex === "female") return ui.viewerSex;
    return profileMeta && profileMeta.coachPref === "female" ? "female" : "male";
  }

  function resetViewerTransientState() {
    ui.viewerCompare = "good";
    ui.viewerMistakeIdx = 0;
    ui.viewerMuscleIdx = 0;
    ui.viewerPlaying = true;
  }

  function get3DReadoutText(activeEx) {
    if (ui.viewerEngine === "loading") return "Loading 3D…";
    if (ui.viewerEngine === "fallback") return activeEx.angleLabel;
    const mistakes = (activeEx.model3d && activeEx.model3d.mistakes) || [];
    if (ui.viewerCompare === "mistake" && mistakes.length) {
      const m = mistakes[Math.max(0, Math.min(mistakes.length - 1, ui.viewerMistakeIdx))];
      return `Mistake: ${m.label}`;
    }
    return "Good Form";
  }

  function get3DFallbackBadge() {
    if (ui.viewerEngine !== "fallback") return "";
    if (ui.viewerFallbackReason === "reduced-motion") return "Lite view (reduced motion)";
    if (ui.viewerFallbackReason === "offline") return "Offline lite view";
    if (ui.viewerFallbackReason === "no-webgl" || ui.viewerFallbackReason === "webgl-lost") return "Lite view";
    return "Lite view";
  }

  function render3DControlsInnerHTML(activeEx) {
    const sex = getActiveViewerSex();
    const m3d = activeEx.model3d || null;
    const mistakes = (m3d && m3d.mistakes) || [];
    const muscles = m3d && Array.isArray(m3d.muscles) && m3d.muscles.length
      ? m3d.muscles
      : activeEx.muscles.map((id) => ({ name: (D.MUSCLES[id] && D.MUSCLES[id].label) || id, share: 1 }));
    const isFallback = ui.viewerEngine === "fallback";
    const fbBadge = get3DFallbackBadge();

    const pillsHTML = ui.viewerShowPills
      ? `<div class="pill-scroll-row">${D.EXERCISES_3D.map((e) => `
          <button type="button" class="pill-btn${e.id === activeEx.id ? " active" : ""}" data-select-ex="${e.id}">${esc(e.name.split(" ").slice(-2).join(" "))}</button>
        `).join("")}</div>`
      : "";

    const mistakeRowHTML = !isFallback && ui.viewerCompare === "mistake" && mistakes.length
      ? `<div class="biomech-mistake-row" role="group" aria-label="Common mistakes">
          ${mistakes.map((m, i) => `
            <button type="button" class="pill-btn biomech-mistake-chip${i === ui.viewerMistakeIdx ? " active" : ""}" data-3d-mistake-idx="${i}" aria-pressed="${i === ui.viewerMistakeIdx ? "true" : "false"}">${esc(m.label)}</button>
          `).join("")}
        </div>`
      : "";

    const muscleRowHTML = `
      <div class="biomech-muscle-row">
        <span class="biomech-meta-label">Primary muscles (guide):</span>
        <div class="biomech-muscle-chips">
          ${muscles.map((m, i) => {
            const idx = i + 1;
            const active = !isFallback && ui.viewerMuscleIdx === idx;
            return isFallback
              ? `<span class="biomech-muscle-tag">${esc(m.name)}</span>`
              : `<button type="button" class="biomech-muscle-chip${active ? " active" : ""}" data-3d-muscle="${idx}" aria-pressed="${active ? "true" : "false"}">${esc(m.name)}</button>`;
          }).join("")}
        </div>
      </div>
    `;

    return `
      <div class="biomech-title-row">
        <div class="biomech-title-wrap">
          <strong style="font-size:15px;">${esc(activeEx.name)}</strong>
          <span class="badge accent">${esc(activeEx.setsReps)}</span>
          ${fbBadge ? `<span class="badge biomech-fb-badge">${esc(fbBadge)}</span>` : ""}
        </div>
        ${!isFallback ? `
          <div class="biomech-seg" role="group" aria-label="Body model">
            <button type="button" class="biomech-seg-btn${sex === "male" ? " active" : ""}" data-3d-sex="male" aria-pressed="${sex === "male" ? "true" : "false"}">Male</button>
            <button type="button" class="biomech-seg-btn${sex === "female" ? " active" : ""}" data-3d-sex="female" aria-pressed="${sex === "female" ? "true" : "false"}">Female</button>
          </div>
        ` : ""}
      </div>

      <div class="biomech-toolbar">
        ${!isFallback && mistakes.length ? `
          <div class="biomech-seg biomech-seg-compare" role="group" aria-label="Form comparison">
            <button type="button" class="biomech-seg-btn good${ui.viewerCompare === "good" ? " active" : ""}" data-3d-compare="good" aria-pressed="${ui.viewerCompare === "good" ? "true" : "false"}">Good Form</button>
            <button type="button" class="biomech-seg-btn bad${ui.viewerCompare === "mistake" ? " active" : ""}" data-3d-compare="mistake" aria-pressed="${ui.viewerCompare === "mistake" ? "true" : "false"}">Common Mistake</button>
          </div>
        ` : `
          <div class="biomech-seg" role="group" aria-label="Camera angle">
            <button type="button" class="biomech-seg-btn" data-cam="iso">3/4</button>
            <button type="button" class="biomech-seg-btn" data-cam="front">Front</button>
            <button type="button" class="biomech-seg-btn" data-cam="side">Side</button>
          </div>
        `}

        <div class="biomech-playback-group">
          <button type="button" class="btn-ghost biomech-play-btn" data-3d-toggle="play" aria-pressed="${ui.viewerPlaying ? "true" : "false"}">${ui.viewerPlaying ? "Pause" : "Play"}</button>
          <div class="biomech-seg" role="group" aria-label="Playback speed">
            ${[0.5, 0.75, 1].map((sp) => `
              <button type="button" class="biomech-seg-btn${ui.viewerSpeed === sp ? " active" : ""}" data-3d-speed="${sp}" aria-pressed="${ui.viewerSpeed === sp ? "true" : "false"}">${sp === 1 ? "1×" : `${sp}×`}</button>
            `).join("")}
          </div>
        </div>
      </div>

      ${mistakeRowHTML}
      ${muscleRowHTML}
      ${pillsHTML}
      <ul class="cue-list">
        ${activeEx.cues.map((c) => `<li>${esc(c)}</li>`).join("")}
      </ul>
    `;
  }

  function get3DScopeEl() {
    const previewModal = document.getElementById("preview-modal");
    if (previewModal && !previewModal.hidden && previewModal.querySelector(".biomech-panel")) {
      return previewModal;
    }
    return document;
  }

  function sync3DPanelUI() {
    const scopeEl = get3DScopeEl();
    const panel = scopeEl.querySelector(".biomech-panel");
    if (!panel) return;
    const activeEx = D.getExerciseById(profileData.splitMixer.activeExerciseId);
    panel.classList.toggle("is-fallback", ui.viewerEngine === "fallback");
    panel.classList.toggle("is-loading", ui.viewerEngine === "loading");
    panel.classList.toggle("is-3d", ui.viewerEngine === "3d");

    const readoutEl = panel.querySelector(".biomech-readout");
    if (readoutEl) {
      readoutEl.textContent = get3DReadoutText(activeEx);
      readoutEl.classList.toggle("is-mistake", ui.viewerEngine === "3d" && ui.viewerCompare === "mistake");
      readoutEl.classList.toggle("is-good", ui.viewerEngine === "3d" && ui.viewerCompare === "good");
    }

    const hintEl = panel.querySelector(".biomech-hint-text");
    if (hintEl) {
      hintEl.innerHTML = `<span class="biomech-hint-desktop">Drag to orbit · Scroll to zoom</span><span class="biomech-hint-touch">Drag sideways to turn · Pinch or ± to zoom</span>`;
    }

    const slot = panel.querySelector(".biomech-controls-slot");
    if (slot) slot.innerHTML = render3DControlsInnerHTML(activeEx);
  }

  function destroy3DViewer() {
    if (ui.viewer3D) { ui.viewer3D.destroy(); ui.viewer3D = null; }
  }

  function mount3DViewerIfPresent() {
    destroy3DViewer();
    const scopeEl = get3DScopeEl();
    const canvas = scopeEl.querySelector(".biomech-canvas");
    if (!canvas) return;
    const activeEx = D.getExerciseById(profileData.splitMixer.activeExerciseId);
    ui.viewerEngine = "loading";
    ui.viewerFallbackReason = "";
    sync3DPanelUI();

    ui.viewer3D = new D3.FormGuideController(canvas, {
      exerciseId: activeEx.id,
      sex: getActiveViewerSex(),
      speed: ui.viewerSpeed,
      playing: ui.viewerPlaying,
      compare: ui.viewerCompare,
      mistakeIdx: ui.viewerMistakeIdx,
      muscleIdx: ui.viewerMuscleIdx,
      onReadout: (txt) => {
        const sc = get3DScopeEl();
        const el = sc.querySelector(".biomech-readout");
        if (el && ui.viewerEngine === "fallback" && el.textContent !== txt) el.textContent = txt;
      },
      onMuscleSelect: (idx) => {
        ui.viewerMuscleIdx = idx;
        sync3DPanelUI();
      },
      onStateChange: ({ engine, reason }) => {
        ui.viewerEngine = engine;
        ui.viewerFallbackReason = reason || "";
        if (reason === "reduced-motion") ui.viewerPlaying = false;
        sync3DPanelUI();
      }
    });
  }

  function render3DPanelHTML(showExercisePills) {
    ui.viewerShowPills = Boolean(showExercisePills);
    const activeEx = D.getExerciseById(profileData.splitMixer.activeExerciseId);

    return `
      <div class="biomech-panel is-${esc(ui.viewerEngine)}" id="biomech-panel">
        <div class="biomech-canvas-wrap">
          <canvas id="biomech-canvas" class="biomech-canvas" aria-label="3D form guide for ${esc(activeEx.name)}"></canvas>
          <div class="biomech-hud-top">
            <span class="biomech-hud-pill biomech-readout" id="biomech-readout">${esc(get3DReadoutText(activeEx))}</span>
            <div class="biomech-zoom-group" role="group" aria-label="Zoom and reset view">
              <button type="button" class="biomech-hud-btn" data-3d-zoom="out" aria-label="Zoom out">−</button>
              <button type="button" class="biomech-hud-btn" data-3d-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" class="biomech-hud-btn biomech-hud-reset" data-3d-reset="1" aria-label="Reset camera view">Reset</button>
            </div>
          </div>
          <div class="biomech-hint-bar">
            <span class="biomech-hint-pill biomech-hint-text" id="biomech-hint-text"><span class="biomech-hint-desktop">Drag to orbit · Scroll to zoom</span><span class="biomech-hint-touch">Drag sideways to turn · Pinch or ± to zoom</span></span>
          </div>
        </div>
        <div class="biomech-controls biomech-controls-slot" id="biomech-controls-slot">
          ${render3DControlsInnerHTML(activeEx)}
        </div>
      </div>
    `;
  }

  function renderSplitMixerHTML() {
    const sm = profileData.splitMixer;
    const queue = D.buildSplitQueue(sm.mode, sm.swapOrder);
    const doneSet = new Set(sm.completedIds || []);
    const modeBtns = [
      { id: "split", label: "Legs / Upper Split" },
      { id: "legs",  label: "Legs Only" },
      { id: "upper", label: "Upper Only" },
      { id: "full",  label: "Full Body Mix" }
    ];
    const splitOrderText = sm.swapOrder ? "Upper → Legs" : "Legs → Upper";

    return `
      <div class="split-mixer-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:15px;">${sm.mode === "split" ? `Split Order: ${splitOrderText}` : modeBtns.find((b) => b.id === sm.mode).label}</strong>
          ${sm.mode === "split" ? `
            <button type="button" class="btn-secondary" data-split-swap="1" style="min-height:38px;">
              ⇄ Swap Order
            </button>
          ` : ""}
        </div>

        <div class="pill-scroll-row">
          ${modeBtns.map((b) => `
            <button type="button" class="pill-btn${sm.mode === b.id ? " active" : ""}" data-split-mode="${b.id}">${b.label}</button>
          `).join("")}
        </div>

        <div class="split-queue">
          ${queue.map((ex, idx) => {
            const isActive = ex.id === sm.activeExerciseId;
            const isDone = doneSet.has(ex.id);
            return `
              <div class="split-block${isActive ? " active" : ""}">
                <div class="split-block-left">
                  <button type="button" class="check-box" data-split-check="${ex.id}" aria-label="Mark ${esc(ex.name)} complete" style="background:${isDone ? "var(--accent)" : "transparent"};border-color:${isDone ? "var(--accent)" : "var(--border-strong)"};">
                    ${isDone ? "✓" : ""}
                  </button>
                  <button type="button" class="split-block-btn" data-select-ex="${ex.id}">
                    <div class="split-block-name">${idx + 1}. ${esc(ex.name)}</div>
                    <div class="split-block-meta">${ex.group === "legs" ? "Legs" : "Upper"} · ${esc(ex.setsReps)}</div>
                  </button>
                </div>
                <span class="badge ${isActive ? "accent" : ""}">${isActive ? "3D" : "View"}</span>
              </div>
            `;
          }).join("")}
        </div>

        <button type="button" class="btn-primary" data-log-split="1">
          Log Completed Split (${queue.length} Drills)
        </button>
      </div>
    `;
  }

  // ---------- Render: Header & Sidebar Identity ----------
  function getProfileFavoriteCount() {
    if (!profileMeta || !profileData) return 0;
    return D.getAllFavoritesStrict({
      mode: profileMeta.mode,
      duration: "all",
      type: "all",
      favorites: profileData.favorites,
      customVideos: profileData.customVideos
    }).length;
  }

  function renderChrome() {
    if (!profileMeta || !profileData) return;
    const isYouth = profileMeta.mode === "youth";
    const initial = (profileMeta.displayName || (isYouth ? "Y" : "A")).trim().charAt(0).toUpperCase();

    const avatarEl = document.getElementById("sidebar-avatar");
    const nameEl = document.getElementById("sidebar-profile-name");
    const modeEl = document.getElementById("sidebar-profile-mode");
    if (avatarEl) avatarEl.textContent = initial;
    if (nameEl) nameEl.textContent = profileMeta.displayName;
    if (modeEl) modeEl.textContent = `${isYouth ? "Youth" : "Adult"} · ${profileMeta.coachPref.toUpperCase()}`;

    const themeSub = profileData.theme === "glass"
      ? `Glass · ${D.SEASONS[document.documentElement.dataset.season]?.label || "Seasonal"}`
      : (profileData.theme === "night" ? "Night OLED" : "Calm Editorial");

    const favCount = getProfileFavoriteCount();
    const isFavTabActive = ui.view === "home" && profileData.workoutMode === "favorites";

    const titles = {
      home: isFavTabActive
        ? ["Favorites", `${favCount} saved for ${profileMeta.displayName}`]
        : ["Today", `${profileMeta.displayName} · ${themeSub}`],
      favorites: ["Favorites", `${favCount} saved for ${profileMeta.displayName}`],
      tools: ["Tools", "Recovery, Log, Nutrition, Devices & Settings"]
    };
    const [hTitle, hSub] = titles[ui.view] || titles.home;
    document.getElementById("header-title").textContent = hTitle;
    document.getElementById("header-subtitle").textContent = hSub;

    const favCountEl = document.getElementById("sidebar-fav-count");
    if (favCountEl) favCountEl.textContent = String(favCount);

    const navActiveKey = ui.view === "tools" ? "tools" : (isFavTabActive ? "favorites" : "home");
    document.querySelectorAll("[data-view]").forEach((btn) => {
      const active = btn.dataset.view === navActiveKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });
    const activePanelId = ui.view === "tools" ? "view-tools" : "view-home";
    document.querySelectorAll(".view-panel").forEach((sec) => {
      sec.classList.toggle("active", sec.id === activePanelId);
    });
  }

  // ---------- Render: HOME — Slim 1-Tap Quick Status Strip ----------
  function renderHomeQuickStrip() {
    const el = document.getElementById("home-quick-strip");
    if (!el) return;
    const bs = profileData.bodyStats;
    const ah = profileData.devices.appleHealthSummary || {};
    const btSnap = DEV.getBluetoothSnapshot();
    const topPr = profileData.prs.find((p) => p.isPr);

    const bodyText = (bs.heightCm || bs.weightKg)
      ? `${S.formatHeight(bs)} · ${S.formatWeight(bs)}`
      : "+ Height & Weight";

    const devText = btSnap.connected
      ? `♥ ${btSnap.currentBpm || "Live"} BPM`
      : (ah.latestSteps ? `Watch · ${ah.latestSteps.toLocaleString()} steps` : "Watch / BT");

    el.innerHTML = `
      <button type="button" class="channel-chip" data-nav-go="plan">${esc(bodyText)}</button>
      <button type="button" class="channel-chip" data-go-devices="1">${esc(devText)}</button>
      <button type="button" class="channel-chip" data-open-favorites="1">♥ Saved (${profileData.favorites.length})</button>
      ${topPr ? `<button type="button" class="channel-chip" data-nav-go="log">★ PR: ${esc(topPr.exercise)} ${topPr.weight}${esc(topPr.unit)}</button>` : ""}
    `;
  }

  // ---------- Render: HOME — Today's Workout Card (Zero Redundant Text) ----------
  function renderTodayWorkoutCard() {
    const el = document.getElementById("card-today-workout");
    if (!el) return;

    const isYouth = profileMeta.mode === "youth";
    const w = D.getWorkoutById(profileData.selectedWorkoutId, profileData.customVideos);
    const isFav = profileData.favorites.includes(w.id);
    const btSnap = DEV.getBluetoothSnapshot();

    const videoSectionHTML = `
      <div class="media-stage">
        ${ui.playerActive
          ? `<iframe class="yt-iframe" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(w.ytId)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(w.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
          : `
            <img class="media-poster" src="${ytThumb(w.ytId)}" alt="${esc(w.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackPosterSvg(w.title)}';">
            <div class="media-scrim">
              <div class="media-top-badges">
                <div class="pill-row">
                  <span class="badge accent">${w.trustedTop10 ? "✓ Top 10 Trusted" : esc(w.tags[0] || w.category)}</span>
                  <span class="badge">${w.minutes}m · ${esc(w.intensity)}</span>
                </div>
                <button type="button" class="fav-btn${isFav ? " is-fav" : ""}" data-toggle-fav="${w.id}" aria-label="${isFav ? "Remove from favorites" : "Save to favorites"}">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2"><path d="M12 21s-7-4.5-9.2-9.2C1.2 8.2 3.4 4.5 7 4.5c2.1 0 3.7 1.1 5 2.7 1.3-1.6 2.9-2.7 5-2.7 3.6 0 5.8 3.7 4.2 7.3C19 16.5 12 21 12 21z"/></svg>
                </button>
              </div>
              <div class="media-overlay-info">
                <h3 class="media-overlay-title">${esc(w.title)}</h3>
                <p class="media-overlay-meta">${esc(w.creator)}</p>
              </div>
            </div>
          `
        }
      </div>

      ${ui.playerActive ? `
        <div class="session-timer-bar">
          <div>
            <span class="session-timer-clock tabular" id="live-timer-clock">${formatTimer(ui.timerSeconds)}</span>
            ${btSnap.connected && btSnap.currentBpm ? `<span class="badge accent" style="margin-left:8px;">♥ ${btSnap.currentBpm} BPM</span>` : ""}
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary" data-timer-toggle="1">${ui.timerRunning ? "Pause" : "Resume"}</button>
            <button type="button" class="btn-secondary" data-stop-player="1">Close</button>
          </div>
        </div>
        <button type="button" class="btn-primary" data-complete-active-workout="1">
          ✓ Finish &amp; Log (${w.minutes} min)
        </button>
      ` : `
        <div class="session-controls">
          <button type="button" class="btn-primary" data-start-session="1">
            ▶ Start Session (${w.minutes} min)
          </button>
          <button type="button" class="btn-secondary tall" data-nav-go="workouts">
            Swap Video
          </button>
        </div>
      `}
    `;

    if (isYouth) {
      el.innerHTML = `
        <div class="card-header">
          <h2 class="card-title">Today's Session</h2>
          <div class="pill-row">
            <button type="button" class="pill-btn${ui.youthTab === "3d" ? " active" : ""}" data-youth-tab="3d">3D &amp; Mixer</button>
            <button type="button" class="pill-btn${ui.youthTab === "video" ? " active" : ""}" data-youth-tab="video">Video</button>
          </div>
        </div>
        ${ui.youthTab === "3d"
          ? `${render3DPanelHTML(false)}${renderSplitMixerHTML()}`
          : `${videoSectionHTML}`
        }
      `;
    } else {
      el.innerHTML = `
        <div class="card-header">
          <h2 class="card-title">Today's Workout</h2>
        </div>
        ${videoSectionHTML}
      `;
    }
  }

  // ---------- Render: HOME — Readiness Ring ----------
  function renderReadinessCard() {
    const el = document.getElementById("card-readiness");
    if (!el) return;

    const r = computeReadiness();
    const radius = 50;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - r.score / 100);
    const strokeColor = r.score >= 66 ? "var(--status-good)" : (r.score >= 48 ? "var(--status-warn)" : "var(--status-danger)");

    const rows = [
      { key: "sleep",    label: "Sleep",    opts: ["Poor", "Fair", "Good", "Great"], val: r.sleep },
      { key: "energy",   label: "Energy",   opts: ["Low", "Steady", "High", "Peak"], val: r.energy },
      { key: "soreness", label: "Soreness", opts: ["High", "Mod", "Mild", "Fresh"],  val: r.soreness }
    ];

    el.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">Readiness</h2>
        <span class="badge ${r.badgeClass}">${r.checkedIn ? "Checked In" : "3-Tap Check-In"}</span>
      </div>

      <div class="readiness-top">
        <div class="ring-wrap" aria-label="Readiness score ${r.score} out of 100">
          <svg class="ring-svg" viewBox="0 0 120 120">
            <circle class="ring-track" cx="60" cy="60" r="${radius}"/>
            <circle class="ring-progress" cx="60" cy="60" r="${radius}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" style="stroke:${strokeColor}"/>
          </svg>
          <div class="ring-center">
            <span class="ring-score tabular">${r.score}</span>
            <span class="ring-label">${r.label}</span>
          </div>
        </div>
        <div class="readiness-copy">
          <div class="readiness-headline">${r.headline}</div>
          <div class="pill-row">
            <span class="badge">3-Day: ${r.recentCount}</span>
            ${r.loadPenalty > 0 ? `<span class="badge warn">Load −${r.loadPenalty}</span>` : `<span class="badge accent">Fresh</span>`}
          </div>
        </div>
      </div>

      <div class="checkin-rows" aria-label="3-tap daily readiness check-in">
        ${rows.map((row) => `
          <div class="checkin-row">
            <span class="checkin-name">${row.label}</span>
            <div class="checkin-seg">
              ${row.opts.map((txt, i) => `
                <button type="button" class="tap-opt${row.val === i + 1 ? " active" : ""}" data-checkin-key="${row.key}" data-checkin-val="${i + 1}">${txt}</button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // ---------- Render: HOME — Daily Checklist ----------
  function renderChecklistCard() {
    const el = document.getElementById("card-checklist");
    if (!el) return;
    const today = S.todayKey();
    const items = profileData.checklist.items;
    const doneSet = new Set(profileData.checklist.completedByDate[today] || []);
    const doneCount = items.filter((i) => doneSet.has(i.id)).length;
    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

    el.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">Daily Checklist</h2>
        <span class="badge ${pct === 100 ? "good" : "accent"} tabular">${doneCount} / ${items.length}</span>
      </div>

      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

      <div class="checklist-items">
        ${items.map((item) => {
          const isDone = doneSet.has(item.id);
          return `
            <div class="check-row${isDone ? " done" : ""}">
              <button type="button" class="check-toggle" data-check-item="${item.id}" aria-pressed="${isDone ? "true" : "false"}">
                <span class="check-box" aria-hidden="true">${isDone ? "✓" : ""}</span>
                <span class="check-text">${esc(item.label)}</span>
              </button>
              <button type="button" class="check-del" data-del-habit="${item.id}" aria-label="Remove ${esc(item.label)}">×</button>
            </div>
          `;
        }).join("")}
      </div>

      <form class="inline-add-form" id="add-habit-form">
        <input type="text" class="text-input" id="new-habit-input" maxlength="36" placeholder="+ Add habit" aria-label="New daily habit">
        <button type="submit" class="btn-secondary" style="min-width:68px;">Add</button>
      </form>
    `;
  }

  // ---------- Render: HOME — Protein & Macro Target ----------
  function renderMacrosCard() {
    const el = document.getElementById("card-macros");
    if (!el) return;
    const today = S.todayKey();
    const targets = profileData.macros.targets;
    const log = profileData.macros.logsByDate[today] || { protein: 0, carbs: 0, fat: 0 };
    const pPct = Math.min(100, Math.round((log.protein / Math.max(1, targets.protein)) * 100));
    const estKcal = Math.round(log.protein * 4 + log.carbs * 4 + log.fat * 9);

    el.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">Protein &amp; Macros</h2>
        <span class="badge ${pPct >= 100 ? "good" : "accent"} tabular">${pPct}%</span>
      </div>

      <div class="macro-hero">
        <div>
          <span class="macro-big tabular">${log.protein}g</span>
          <span class="macro-target-sub tabular"> / ${targets.protein}g</span>
        </div>
        <span class="badge tabular">~${estKcal} cal</span>
      </div>

      <div class="progress-track"><div class="progress-fill" style="width:${pPct}%"></div></div>

      <div class="macro-sub-bars">
        <div class="macro-mini-box"><span class="macro-mini-k">Carbs</span><span class="macro-mini-v tabular">${log.carbs}/${targets.carbs}g</span></div>
        <div class="macro-mini-box"><span class="macro-mini-k">Fat</span><span class="macro-mini-v tabular">${log.fat}/${targets.fat}g</span></div>
        <div class="macro-mini-box"><span class="macro-mini-k">Left</span><span class="macro-mini-v tabular">${Math.max(0, targets.protein - log.protein)}g P</span></div>
      </div>

      <div class="quick-macro-row">
        <button type="button" class="btn-secondary" data-add-protein="10">+10g</button>
        <button type="button" class="btn-secondary" data-add-protein="25">+25g</button>
        <button type="button" class="btn-secondary" data-toggle-custom-macro="1">${ui.customMacroOpen ? "Done" : "Custom"}</button>
      </div>

      ${ui.customMacroOpen ? `
        <form id="custom-macro-form" style="display:flex;flex-direction:column;gap:8px;padding-top:6px;border-top:1px solid var(--border);">
          <div class="form-grid-3">
            <input type="number" class="text-input" id="cm-protein" min="0" max="300" placeholder="Protein g" aria-label="Custom protein grams">
            <input type="number" class="text-input" id="cm-carbs" min="0" max="500" placeholder="Carbs g" aria-label="Custom carbs grams">
            <input type="number" class="text-input" id="cm-fat" min="0" max="200" placeholder="Fat g" aria-label="Custom fat grams">
          </div>
          <button type="submit" class="btn-primary">Save Entry</button>
        </form>
      ` : ""}
    `;
  }

  // ---------- Render: HOME — Compact Muscle Recovery Card ----------
  function renderMuscleRecoveryCard() {
    const el = document.getElementById("card-muscle-recovery");
    if (!el) return;
    const recovery = BM.computeMuscleRecovery(profileData.sessions);
    el.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">Muscle Recovery</h2>
        <button type="button" class="btn-ghost" data-nav-go="recovery">Full Map →</button>
      </div>
      ${BM.renderBodyMapHTML(recovery, ui.selectedMuscle, { compact: true })}
    `;
  }

  // ---------- Render: HOME — Yearly Consistency Heatmap ----------
  function renderConsistencyCard() {
    const el = document.getElementById("card-consistency");
    if (!el) return;

    const c = computeConsistency();
    const selKey = ui.selectedHeatDate || S.todayKey();
    const selEntry = c.byDate[selKey];
    const selDetail = selEntry
      ? `${selKey}: ${selEntry.count} workout${selEntry.count === 1 ? "" : "s"} (${selEntry.minutes}m)`
      : `${selKey}: Rest day`;

    const monthSlots = new Array(53).fill("");
    c.monthHeaders.forEach((mh) => { monthSlots[mh.weekIdx] = mh.label; });

    el.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">Yearly Consistency</h2>
        <div class="heatmap-stats">
          <div class="stat-mini"><span class="stat-mini-val tabular">${c.adherencePct}%</span><span class="stat-mini-lbl">Week (${c.weekSessions}/${c.goal})</span></div>
          <div class="stat-mini"><span class="stat-mini-val tabular">${c.streak}d</span><span class="stat-mini-lbl">Streak</span></div>
          <div class="stat-mini"><span class="stat-mini-val tabular">${c.totalYearSessions}</span><span class="stat-mini-lbl">12-Mo</span></div>
        </div>
      </div>

      <div class="heatmap-scroll">
        <div class="heatmap-inner">
          <div class="heatmap-months">
            <span></span>
            ${monthSlots.map((lbl) => `<span>${lbl}</span>`).join("")}
          </div>
          <div class="heatmap-body">
            <div class="heatmap-days" aria-hidden="true"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div>
            <div class="heatmap-grid" role="grid" aria-label="12-month workout consistency heatmap">
              ${c.cells.map((cell) => {
                const tip = cell.entry ? `${cell.date}: ${cell.entry.count} workout(s), ${cell.entry.minutes} min` : `${cell.date}: Rest day`;
                return `<button type="button" class="heat-dot${cell.isToday ? " is-today" : ""}" data-level="${cell.level}" data-heat-date="${cell.date}" title="${esc(tip)}" aria-label="${esc(tip)}"${cell.isFuture ? ' style="opacity:0.25;"' : ""}></button>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="heatmap-footer">
        <span id="heat-detail-readout">${selDetail}</span>
        <span class="heat-legend">
          Less
          <span class="heat-swatch" style="background:var(--heat-0)"></span>
          <span class="heat-swatch" style="background:var(--heat-1)"></span>
          <span class="heat-swatch" style="background:var(--heat-2)"></span>
          <span class="heat-swatch" style="background:var(--heat-3)"></span>
          More
        </span>
      </div>
    `;
  }

  // ---------- Render: WORKOUTS TAB (Clean Smart Search + Videos Immediately Above the Fold) ----------
  function renderWorkoutsView() {
    const el = document.getElementById("view-workouts");
    if (!el) return;

    const isYouth = profileMeta.mode === "youth";
    const cats = [
      { id: "all",       label: "All" },
      { id: "treadmill", label: "Treadmill" },
      { id: "strength",  label: "Strength" },
      { id: "mobility",  label: "Yoga" },
      { id: "youth",     label: "Youth" },
      { id: "favorites", label: `♥ Saved (${profileData.favorites.length})` }
    ];

    const coachPref = profileMeta.coachPref || "mix";
    const activeCoachFilter = ui.workoutFilterCoach === "pref" ? coachPref : ui.workoutFilterCoach;
    const rawInput = ui.workoutSearch.trim();
    const isUrlTyped = Boolean(DEV.extractYouTubeId(rawInput));
    const q = isUrlTyped ? "" : rawInput.toLowerCase();
    const allWorkouts = D.getAllWorkouts(profileData.customVideos);

    const filtered = allWorkouts.filter((w) => {
      if (ui.workoutFilterCat === "favorites") {
        if (!profileData.favorites.includes(w.id)) return false;
      } else if (ui.workoutFilterCat !== "all" && w.category !== ui.workoutFilterCat) {
        return false;
      }

      if (ui.workoutFilterChannel === "top10") {
        if (!w.trustedTop10) return false;
      } else if (ui.workoutFilterChannel !== "all") {
        if (w.channelId !== ui.workoutFilterChannel) return false;
      }

      if (activeCoachFilter !== "all" && activeCoachFilter !== "mix") {
        if (w.coach !== activeCoachFilter && w.coach !== "mix") return false;
      }

      if (q) {
        const hay = `${w.title} ${w.creator} ${w.category} ${(w.tags || []).join(" ")} ${w.cues || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = filtered.slice().sort((a, b) => {
      if (isYouth) {
        if (a.category === "youth" && b.category !== "youth") return -1;
        if (b.category === "youth" && a.category !== "youth") return 1;
      }
      if (a.trustedTop10 && !b.trustedTop10) return -1;
      if (b.trustedTop10 && !a.trustedTop10) return 1;
      if (a.coach === coachPref && b.coach !== coachPref) return -1;
      if (b.coach === coachPref && a.coach !== coachPref) return 1;
      return 0;
    });

    const activeChannelObj = D.TOP_10_CHANNELS.find((c) => c.id === ui.workoutFilterChannel) || null;
    const filterSummary = [
      activeChannelObj ? activeChannelObj.name : (ui.workoutFilterChannel === "top10" ? "Top 10 Only" : "Top 10 Channels"),
      `Coach: ${ui.workoutFilterCoach === "pref" ? coachPref : ui.workoutFilterCoach}`
    ].join(" · ");

    el.innerHTML = `
      ${isYouth ? `
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Youth 3D Form &amp; Split Mixer</h2>
          </div>
          <div class="two-col-grid">
            ${render3DPanelHTML(false)}
            ${renderSplitMixerHTML()}
          </div>
        </article>
      ` : ""}

      <!-- Compact Smart Search Bar (Filters Library OR Plays Any Pasted YouTube Link!) -->
      <article class="card" style="gap:10px;">
        <form id="smart-workout-search-form" class="smart-search-row">
          <input type="search" class="text-input" id="workout-search-input" value="${esc(ui.workoutSearch)}" placeholder="Search trusted workouts or paste a YouTube link..." aria-label="Search trusted workouts or paste a YouTube link">
          ${isUrlTyped ? `
            <button type="submit" class="btn-primary" style="width:auto;min-height:46px;padding:0 16px;font-size:14px;" ${ui.ytImportBusy ? "disabled" : ""}>
              ${ui.ytImportBusy ? "Checking..." : "▶ Play Link"}
            </button>
          ` : `
            <button type="button" class="btn-secondary" data-toggle-workout-filters="1" aria-expanded="${ui.workoutFiltersOpen ? "true" : "false"}" style="white-space:nowrap;">
              ${ui.workoutFiltersOpen ? "Hide Filters" : "Top 10 ▾"}
            </button>
          `}
        </form>

        ${ui.ytImportStatus ? `<div class="card-sub" style="margin:0;">${esc(ui.ytImportStatus)}</div>` : ""}

        <!-- Single-Row Category Strip (Horizontal Scroll on Phone — Never Wraps Into 3 Rows!) -->
        <div class="pill-scroll-row">
          ${cats.map((c) => `
            <button type="button" class="pill-btn${ui.workoutFilterCat === c.id ? " active" : ""}" data-wf-cat="${c.id}">${c.label}</button>
          `).join("")}
        </div>

        <!-- Contextual 1-Tap YouTube Search Tie-Back When Typing a Search Query -->
        ${q ? `
          <div class="pill-scroll-row">
            <a class="channel-chip active" href="${esc(D.buildTrustedYouTubeSearchUrl(rawInput, activeChannelObj ? activeChannelObj.id : "caroline-girvan"))}" target="_blank" rel="noopener noreferrer">
              Search "${esc(rawInput)}" on YouTube (${esc(activeChannelObj ? activeChannelObj.name : "Top 10")}) ↗
            </a>
            ${D.TOP_10_CHANNELS.slice(0, 3).map((ch) => `
              <a class="channel-chip" href="${esc(D.buildTrustedYouTubeSearchUrl(rawInput, ch.id))}" target="_blank" rel="noopener noreferrer">
                ${esc(ch.name)} ↗
              </a>
            `).join("")}
          </div>
        ` : ""}

        <!-- Collapsible Top-10 Trusted Channels & Coach Filter Drawer (Zero Clutter by Default!) -->
        ${ui.workoutFiltersOpen ? `
          <div class="trusted-search-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="field-label">${esc(filterSummary)}</span>
              <button type="button" class="help-mini-btn" data-open-guide="workouts">? How Search Works</button>
            </div>

            <div class="pill-row">
              <button type="button" class="channel-chip${ui.workoutFilterChannel === "all" ? " active" : ""}" data-wf-channel="all">All</button>
              <button type="button" class="channel-chip${ui.workoutFilterChannel === "top10" ? " active" : ""}" data-wf-channel="top10">✓ Top 10 Only</button>
              ${D.TOP_10_CHANNELS.map((ch) => `
                <button type="button" class="channel-chip${ui.workoutFilterChannel === ch.id ? " active" : ""}" data-wf-channel="${ch.id}">
                  #${ch.rank} ${esc(ch.name)}
                </button>
              `).join("")}
            </div>

            <div class="pill-row">
              <span class="field-label" style="align-self:center;">Coach:</span>
              ${[
                { id: "pref",   label: `Default (${coachPref})` },
                { id: "all",    label: "All" },
                { id: "female", label: "Female" },
                { id: "male",   label: "Male" },
                { id: "mix",    label: "Mix" }
              ].map((opt) => `
                <button type="button" class="pill-btn${ui.workoutFilterCoach === opt.id ? " active" : ""}" data-wf-coach="${opt.id}">${opt.label}</button>
              `).join("")}
            </div>

            ${activeChannelObj ? `
              <a class="btn-secondary" href="${esc(D.buildTrustedYouTubeSearchUrl(rawInput, activeChannelObj.id))}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">
                Browse More ${esc(activeChannelObj.name)} Videos on YouTube ↗
              </a>
            ` : `
              <div class="card-sub" style="margin:0;">Tip: Paste any YouTube link into the search box above to verify the channel and play it inline.</div>
            `}
          </div>
        ` : ""}
      </article>

      <!-- Videos Immediately Visible Above the Fold -->
      <div class="workout-grid">
        ${sorted.length ? sorted.map((w) => {
          const isFav = profileData.favorites.includes(w.id);
          const isSelected = profileData.selectedWorkoutId === w.id;
          return `
            <article class="workout-card${isSelected ? " selected-card" : ""}">
              <div class="workout-thumb-wrap">
                <img class="workout-thumb" src="${ytThumb(w.ytId)}" alt="${esc(w.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackPosterSvg(w.title)}';">
                <div class="workout-thumb-badges">
                  <span class="badge accent">${w.minutes}m · ${esc(w.intensity)}</span>
                  <button type="button" class="fav-btn${isFav ? " is-fav" : ""}" data-toggle-fav="${w.id}" aria-label="${isFav ? "Unfavorite" : "Favorite"} ${esc(w.title)}">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2"><path d="M12 21s-7-4.5-9.2-9.2C1.2 8.2 3.4 4.5 7 4.5c2.1 0 3.7 1.1 5 2.7 1.3-1.6 2.9-2.7 5-2.7 3.6 0 5.8 3.7 4.2 7.3C19 16.5 12 21 12 21z"/></svg>
                  </button>
                </div>
              </div>
              <div class="workout-card-body">
                <h3 class="workout-card-title">${esc(w.title)}</h3>
                <div class="workout-card-meta">${esc(w.creator)}${w.trustedTop10 ? " · ✓ Top 10" : ""}</div>
                <div class="workout-card-actions">
                  <button type="button" class="btn-primary" style="min-height:46px;font-size:14px;" data-launch-workout="${w.id}">▶ Play</button>
                  <button type="button" class="btn-secondary" data-quick-log-workout="${w.id}">+ Log</button>
                </div>
              </div>
            </article>
          `;
        }).join("") : `
          <article class="card span-12">
            <p class="card-sub" style="margin:0;">No inline matches for "${esc(rawInput)}". Tap a YouTube search button above, then paste any link into the search box to play it here.</p>
          </article>
        `}
      </div>
    `;
  }

  // ---------- Render: RECOVERY TAB (Clean 2-Tab Switch: Muscle Map | Devices & Health) ----------
  function renderRecoveryView() {
    const el = document.getElementById("view-recovery");
    if (!el) return;

    const recovery = BM.computeMuscleRecovery(profileData.sessions);
    const readiness = computeReadiness();
    const mobWorkouts = D.WORKOUTS.filter((w) => w.category === "mobility");
    const dev = profileData.devices;
    const btSnap = DEV.getBluetoothSnapshot();
    const ah = dev.appleHealthSummary || {};
    const freshMeta = S.loadMeta();
    const lastBackupLabel = S.formatRelativeBackup(freshMeta.lastBackupAt);

    el.innerHTML = `
      <div class="seg-control" role="tablist" aria-label="Recovery sections">
        <button type="button" class="seg-btn${ui.recoveryTab === "map" ? " active" : ""}" data-rec-tab="map" role="tab" aria-selected="${ui.recoveryTab === "map"}">Muscle Map</button>
        <button type="button" class="seg-btn${ui.recoveryTab === "devices" ? " active" : ""}" data-rec-tab="devices" role="tab" aria-selected="${ui.recoveryTab === "devices"}">
          Devices &amp; Health${btSnap.connected ? " ●" : ""}
        </button>
      </div>

      ${ui.recoveryTab === "map" ? `
        <div class="two-col-grid">
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">3-Day Muscle Recovery</h2>
              <span class="badge ${readiness.badgeClass}">Readiness ${readiness.score}</span>
            </div>
            ${BM.renderBodyMapHTML(recovery, ui.selectedMuscle)}
          </article>

          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Stretch &amp; Recovery Videos</h2>
            </div>
            <div class="log-list">
              ${mobWorkouts.map((w) => `
                <div class="log-item">
                  <div class="log-item-main">
                    <div class="log-item-title">${esc(w.title)}</div>
                    <div class="log-item-sub">${esc(w.creator)} · ${w.minutes}m${w.trustedTop10 ? " · ✓ Top 10" : ""}</div>
                  </div>
                  <button type="button" class="btn-secondary" data-launch-workout="${w.id}">▶ Play</button>
                </div>
              `).join("")}
            </div>
          </article>
        </div>
      ` : `
        <article class="card" id="card-devices-health">
          <div class="card-header">
            <h2 class="card-title">Apple Watch, iPhone Health &amp; Bluetooth</h2>
            <button type="button" class="help-mini-btn" data-open-guide="devices">? Guide</button>
          </div>

          <!-- 1-Line Explicit Permission Toggle -->
          <div class="permission-banner">
            <div class="permission-row">
              <div>
                <strong style="font-size:14.5px;">Device &amp; Health Permission</strong>
                <div class="card-sub" style="margin:2px 0 0;">${dev.permissionGranted ? "On — everything stays privately on this device." : "Off — tap Allow to connect Bluetooth or import Apple Health."}</div>
              </div>
              <button type="button" class="${dev.permissionGranted ? "btn-secondary" : "btn-primary"}" data-toggle-device-perm="1" style="width:auto;min-height:46px;padding:0 18px;">
                ${dev.permissionGranted ? "✓ Allowed (Turn Off)" : "Allow Access"}
              </button>
            </div>
          </div>

          ${dev.permissionGranted ? `
            <div class="two-col-grid">
              <!-- Apple Watch & iPhone Health -->
              <div class="hr-live-box">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="font-size:15px;">Apple Watch &amp; iPhone Health</strong>
                  <span class="badge accent">${ah.workoutsImported ? `${ah.workoutsImported} Synced` : "Ready"}</span>
                </div>

                <div class="pill-row">
                  <span class="badge tabular">Steps: ${ah.latestSteps ? ah.latestSteps.toLocaleString() : "—"}</span>
                  <span class="badge tabular">Resting HR: ${ah.restingHr ? `${ah.restingHr} bpm` : "—"}</span>
                  <span class="badge tabular">Avg HR: ${ah.lastAvgHr ? `${ah.lastAvgHr} bpm` : "—"}</span>
                </div>

                <label class="btn-primary" for="import-apple-health-file" style="cursor:pointer;">
                  Import Apple Health File
                </label>
                <input type="file" id="import-apple-health-file" accept=".xml,.csv,text/xml,application/xml,text/csv" class="sr-only">

                <details class="compact-drawer">
                  <summary><span>How to export from iPhone (3 steps)</span><span>▾</span></summary>
                  <div class="compact-drawer-body">
                    <ol class="step-list">
                      <li>Open the iPhone <strong>Health</strong> app (pink heart).</li>
                      <li>Tap your profile circle → <strong>Export All Health Data</strong>.</li>
                      <li>Save to <strong>Files</strong>, tap once to unzip, then pick <code>export.xml</code> above.</li>
                    </ol>
                  </div>
                </details>

                <details class="compact-drawer">
                  <summary><span>+ Quick 5-Second Watch Check-In</span><span>▾</span></summary>
                  <form id="apple-watch-quick-form" class="compact-drawer-body">
                    <div class="form-grid-2">
                      <select class="select-input" id="aw-type" aria-label="Apple Watch workout type">
                        <option value="Apple Watch Run">Apple Watch Run</option>
                        <option value="Apple Watch Strength">Apple Watch Strength</option>
                        <option value="Apple Watch Walk">Apple Watch Walk</option>
                        <option value="Apple Watch HIIT">Apple Watch HIIT</option>
                        <option value="Apple Watch Cycling">Apple Watch Cycling</option>
                        <option value="Apple Watch Yoga">Apple Watch Yoga</option>
                      </select>
                      <input type="number" class="text-input" id="aw-mins" min="5" max="240" value="30" placeholder="Minutes" aria-label="Workout minutes">
                    </div>
                    <div class="form-grid-2">
                      <input type="number" class="text-input" id="aw-hr" min="45" max="220" placeholder="Avg BPM (optional)" aria-label="Average heart rate BPM">
                      <input type="number" class="text-input" id="aw-steps" min="0" max="100000" placeholder="Steps (optional)" aria-label="Today's step count">
                    </div>
                    <button type="submit" class="btn-secondary">Save Watch Summary</button>
                  </form>
                </details>
              </div>

              <!-- Live Bluetooth Heart Rate -->
              <div class="hr-live-box">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="font-size:15px;">Bluetooth Heart Rate Monitor</strong>
                  <span class="badge ${btSnap.connected ? "good" : ""}">${btSnap.connected ? "Live" : "Ready"}</span>
                </div>

                ${btSnap.supported ? `
                  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;">
                    <div><span class="hr-bpm-big tabular" id="live-hr-bpm">${btSnap.currentBpm || "--"}</span><span style="font-size:13px;font-weight:700;color:var(--text-muted);"> BPM</span></div>
                    <span class="badge ${btSnap.zone.cls}" id="live-hr-zone">${esc(btSnap.zone.label)}</span>
                  </div>
                  <div id="live-hr-sparkline">${DEV.renderHeartRateSparklineSVG(btSnap.samples)}</div>
                  <div class="pill-row">
                    <span class="badge tabular">Avg: ${btSnap.avgBpm || "—"}</span>
                    <span class="badge tabular">Peak: ${btSnap.peakBpm || "—"}</span>
                  </div>
                  <div class="card-sub" id="live-hr-status" style="margin:0;">${esc(btSnap.statusText)}</div>
                  ${btSnap.connected
                    ? `<button type="button" class="btn-danger" data-bt-disconnect="1">Disconnect Sensor</button>`
                    : `<button type="button" class="btn-primary" data-bt-connect="1">Connect Bluetooth Sensor</button>`
                  }
                ` : `
                  <p class="card-sub" style="margin:0;">Safari on iPhone/iPad doesn't allow webpage Bluetooth. Pair live straps in Chrome on desktop/Android, or use Apple Watch sync right here.</p>
                `}
              </div>
            </div>
          ` : ""}

          <!-- Compact Backup Reminder -->
          <div class="backup-reminder-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="flex:1;min-width:200px;">
                <strong style="font-size:13.5px;">Keep your synced stats safe</strong>
                <div class="card-sub" style="margin:2px 0 0;">Saved privately on this device only (no cloud). Last saved backup: <strong>${esc(lastBackupLabel)}</strong>.</div>
              </div>
              <button type="button" class="btn-secondary" data-export-json-any="1" style="white-space:nowrap;">Save My Backup Copy</button>
            </div>
          </div>
        </article>
      `}
    `;
  }

  // ---------- Render: LOG TAB (Single Segmented Logger + Instant History) ----------
  function renderLogView() {
    const el = document.getElementById("view-log");
    if (!el) return;

    const allWorkouts = D.getAllWorkouts(profileData.customVideos);
    const focusOptions = [
      { id: "full",      label: "Full Body" },
      { id: "treadmill", label: "Running / Legs" },
      { id: "upper",     label: "Upper Body" },
      { id: "lower",     label: "Lower Body" },
      { id: "mobility",  label: "Stretch / Core" }
    ];

    el.innerHTML = `
      <div class="two-col-grid">
        <article class="card">
          <div class="seg-control" style="max-width:none;">
            <button type="button" class="seg-btn${ui.logTab === "workout" ? " active" : ""}" data-log-tab="workout">+ Workout</button>
            <button type="button" class="seg-btn${ui.logTab === "lift" ? " active" : ""}" data-log-tab="lift">+ Lift / PR</button>
          </div>

          ${ui.logTab === "workout" ? `
            <form id="log-session-form" style="display:flex;flex-direction:column;gap:11px;">
              <select class="select-input" id="ls-workout" aria-label="Pick a video or custom workout">
                <option value="">Custom workout (type below)</option>
                ${allWorkouts.map((w) => `<option value="${w.id}">${esc(w.title)} (${w.minutes}m)</option>`).join("")}
              </select>
              <input type="text" class="text-input" id="ls-title" placeholder="Workout name (e.g. 20-Min Run)" required>
              <div class="form-grid-2">
                <div class="field-group">
                  <label class="field-label" for="ls-minutes">Minutes</label>
                  <input type="number" class="text-input" id="ls-minutes" min="5" max="180" value="25" required>
                </div>
                <div class="field-group">
                  <label class="field-label" for="ls-focus">Area Worked</label>
                  <select class="select-input" id="ls-focus">
                    ${focusOptions.map((f) => `<option value="${f.id}">${f.label}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div class="field-group">
                <span class="field-label">Effort</span>
                <div class="effort-row">
                  <button type="button" class="effort-btn${ui.logEffort === 4 ? " active" : ""}" data-log-effort="4">Easy</button>
                  <button type="button" class="effort-btn${ui.logEffort === 7 ? " active" : ""}" data-log-effort="7">Moderate</button>
                  <button type="button" class="effort-btn${ui.logEffort === 9 ? " active" : ""}" data-log-effort="9">Hard</button>
                </div>
              </div>
              <button type="submit" class="btn-primary">Save Workout</button>
            </form>
          ` : `
            <form id="log-pr-form" style="display:flex;flex-direction:column;gap:11px;">
              <input type="text" class="text-input" id="pr-exercise" list="pr-exercise-list" placeholder="Exercise (e.g. Goblet Squat)" required>
              <datalist id="pr-exercise-list">
                <option value="Goblet Squat"></option>
                <option value="Dumbbell Bench Press"></option>
                <option value="Romanian Deadlift"></option>
                <option value="Overhead Dumbbell Press"></option>
                <option value="Bent-Over Row"></option>
                <option value="Push-Ups"></option>
                <option value="Pull-Ups"></option>
              </datalist>
              <div class="form-grid-3">
                <div class="field-group"><label class="field-label" for="pr-sets">Sets</label><input type="number" class="text-input" id="pr-sets" min="1" max="20" value="3" required></div>
                <div class="field-group"><label class="field-label" for="pr-reps">Reps</label><input type="number" class="text-input" id="pr-reps" min="1" max="200" value="10" required></div>
                <div class="field-group"><label class="field-label" for="pr-weight">Weight</label><input type="number" class="text-input" id="pr-weight" min="0" max="1500" step="0.5" value="25" required></div>
              </div>
              <select class="select-input" id="pr-unit" aria-label="Weight unit">
                <option value="lb">lb</option>
                <option value="kg">kg</option>
                <option value="bw">Bodyweight</option>
              </select>
              <button type="submit" class="btn-primary">Save Lift &amp; Check PR</button>
            </form>
          `}
        </article>

        <!-- Combined Clean History Feed -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">${ui.logTab === "workout" ? `Recent Workouts (${profileData.sessions.length})` : `Personal Bests & Lifts (${profileData.prs.length})`}</h2>
          </div>

          ${ui.logTab === "workout" ? `
            <div class="log-list">
              ${profileData.sessions.slice(0, 12).map((s) => `
                <div class="log-item">
                  <div class="log-item-main">
                    <div class="log-item-title">${esc(s.title)}</div>
                    <div class="log-item-sub">${esc(s.date)} · ${s.minutes}m${s.avgHr ? ` · ♥ ${s.avgHr} bpm` : ""}</div>
                  </div>
                  <button type="button" class="btn-ghost" data-del-session="${s.id}">Delete</button>
                </div>
              `).join("") || `<p class="card-sub" style="margin:0;">No workouts saved yet.</p>`}
            </div>
          ` : `
            <div class="log-list">
              ${profileData.prs.slice(0, 12).map((p) => `
                <div class="log-item">
                  <div class="log-item-main">
                    <div class="log-item-title">${esc(p.exercise)} ${p.isPr ? `<span class="badge accent-2" style="margin-left:5px;">NEW PR</span>` : ""}</div>
                    <div class="log-item-sub">${esc(p.date)} · ${p.sets}×${p.reps} @ ${p.weight} ${esc(p.unit)}${p.est1rm ? ` · Est. Max ${p.est1rm}` : ""}</div>
                  </div>
                  <button type="button" class="btn-ghost" data-del-pr="${p.id}">Delete</button>
                </div>
              `).join("") || `<p class="card-sub" style="margin:0;">No lifts logged yet.</p>`}
            </div>
          `}
        </article>
      </div>
    `;
  }

  // ---------- Render: PLAN TAB (Tight Body Stats + Weekly Schedule + Nutrition Goals) ----------
  function renderPlanView() {
    const el = document.getElementById("view-plan");
    if (!el) return;
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const todayIdx = (new Date().getDay() + 6) % 7;
    const targets = profileData.macros.targets;

    const bs = profileData.bodyStats;
    const isMetric = bs.unitSystem === "metric";
    const { ft, inches } = S.cmToFtIn(bs.heightCm);
    const weightVal = isMetric ? (bs.weightKg ? Math.round(bs.weightKg * 10) / 10 : "") : (S.kgToLb(bs.weightKg) || "");
    const heightCmVal = bs.heightCm ? Math.round(bs.heightCm) : "";
    const suggestedProtein = S.suggestDailyProteinGrams(bs, profileMeta.mode);

    el.innerHTML = `
      <div class="two-col-grid">
        <!-- Height & Weight (Private On-Device) -->
        <article class="card" id="card-body-stats">
          <div class="card-header">
            <h2 class="card-title">Height &amp; Weight</h2>
            <div class="pill-row">
              <button type="button" class="pill-btn${!isMetric ? " active" : ""}" data-body-unit="us">ft / lb</button>
              <button type="button" class="pill-btn${isMetric ? " active" : ""}" data-body-unit="metric">cm / kg</button>
            </div>
          </div>

          <div class="body-stats-summary">
            <div class="stat-mini"><span class="stat-mini-val tabular">${esc(S.formatHeight(bs))}</span><span class="stat-mini-lbl">Height</span></div>
            <div class="stat-mini"><span class="stat-mini-val tabular">${esc(S.formatWeight(bs))}</span><span class="stat-mini-lbl">Weight</span></div>
            <div class="stat-mini"><span class="stat-mini-val tabular">${suggestedProtein ? `~${suggestedProtein}g` : "—"}</span><span class="stat-mini-lbl">Est. Protein</span></div>
          </div>

          <form id="body-stats-form" style="display:flex;flex-direction:column;gap:10px;">
            ${!isMetric ? `
              <div class="form-grid-3">
                <div class="field-group"><label class="field-label" for="bs-ft">Feet</label><input type="number" class="text-input" id="bs-ft" min="2" max="8" step="1" placeholder="5" value="${ft}"></div>
                <div class="field-group"><label class="field-label" for="bs-in">Inches</label><input type="number" class="text-input" id="bs-in" min="0" max="11" step="1" placeholder="9" value="${inches}"></div>
                <div class="field-group"><label class="field-label" for="bs-weight">Weight (lb)</label><input type="number" class="text-input" id="bs-weight" min="30" max="700" step="0.5" placeholder="165" value="${weightVal}"></div>
              </div>
            ` : `
              <div class="form-grid-2">
                <div class="field-group"><label class="field-label" for="bs-cm">Height (cm)</label><input type="number" class="text-input" id="bs-cm" min="60" max="250" step="1" placeholder="175" value="${heightCmVal}"></div>
                <div class="field-group"><label class="field-label" for="bs-weight">Weight (kg)</label><input type="number" class="text-input" id="bs-weight" min="15" max="320" step="0.1" placeholder="75" value="${weightVal}"></div>
              </div>
            `}
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="submit" class="btn-primary" style="flex:1;min-width:160px;">Save Stats</button>
              ${suggestedProtein ? `<button type="button" class="btn-secondary tall" data-apply-protein-suggest="${suggestedProtein}">Use ${suggestedProtein}g Protein</button>` : ""}
            </div>
          </form>

          ${bs.history.length ? `
            <details class="compact-drawer">
              <summary><span>Weight History (${bs.history.length})</span><span>▾</span></summary>
              <div class="compact-drawer-body">
                ${bs.history.slice(0, 6).map((h) => `
                  <div class="log-item">
                    <div class="log-item-main">
                      <div class="log-item-title tabular">${isMetric ? `${Math.round(h.weightKg * 10) / 10} kg` : `${S.kgToLb(h.weightKg)} lb`}</div>
                      <div class="log-item-sub">${esc(h.date)}${h.note ? ` · ${esc(h.note)}` : ""}</div>
                    </div>
                    <button type="button" class="btn-ghost" data-del-weight="${h.id}">Delete</button>
                  </div>
                `).join("")}
              </div>
            </details>
          ` : ""}
        </article>

        <!-- Daily Nutrition Targets -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Daily Macro Goals</h2>
          </div>
          <form id="macro-targets-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="form-grid-3">
              <div class="field-group"><label class="field-label" for="mt-protein">Protein (g)</label><input type="number" class="text-input" id="mt-protein" min="30" max="400" value="${targets.protein}" required></div>
              <div class="field-group"><label class="field-label" for="mt-carbs">Carbs (g)</label><input type="number" class="text-input" id="mt-carbs" min="30" max="700" value="${targets.carbs}" required></div>
              <div class="field-group"><label class="field-label" for="mt-fat">Fat (g)</label><input type="number" class="text-input" id="mt-fat" min="15" max="250" value="${targets.fat}" required></div>
            </div>
            <button type="submit" class="btn-primary">Save Goals</button>
          </form>

          ${profileMeta.mode === "youth" ? renderSplitMixerHTML() : `
            <details class="compact-drawer" style="margin-top:auto;">
              <summary><span>Workout Split Mixer</span><span>▾</span></summary>
              <div class="compact-drawer-body">${renderSplitMixerHTML()}</div>
            </details>
          `}
        </article>
      </div>

      <!-- 7-Day Training Schedule -->
      <article class="card">
        <div class="card-header">
          <h2 class="card-title">Weekly Schedule</h2>
          <select class="select-input" id="plan-goal-select" aria-label="Weekly workout goal" style="width:auto;min-height:40px;">
            ${[3, 4, 5, 6, 7].map((n) => `<option value="${n}"${profileData.plan.weeklyGoal === n ? " selected" : ""}>Goal: ${n} / week</option>`).join("")}
          </select>
        </div>
        <div class="week-grid">
          ${days.map((d, idx) => `
            <div class="day-plan-card${idx === todayIdx ? " today" : ""}">
              <span class="day-plan-name">${d}${idx === todayIdx ? " · Today" : ""}</span>
              <input type="text" class="text-input" style="min-height:40px;padding:8px 10px;" data-plan-day="${d}" value="${esc(profileData.plan.days[d] || "")}" aria-label="${d} workout plan">
            </div>
          `).join("")}
        </div>
      </article>
    `;
  }

  // ---------- Render: SETTINGS TAB (Clean 3-Card Layout, Safe Destructive Controls) ----------
  function renderSettingsView() {
    const el = document.getElementById("view-settings");
    if (!el) return;

    const autoSeason = D.getAutoSeason();
    const freshMeta = S.loadMeta();
    meta.lastBackupAt = freshMeta.lastBackupAt;
    const lastBackupLabel = S.formatRelativeBackup(meta.lastBackupAt);

    el.innerHTML = `
      <!-- 1. Theme & Season -->
      <article class="card">
        <div class="card-header">
          <h2 class="card-title">Appearance</h2>
          <span class="badge">${esc(profileMeta.displayName)}</span>
        </div>

        <div class="skin-grid">
          ${[
            { id: "glass", name: "Glass",        desc: "Frosted & seasonal" },
            { id: "night", name: "Night / Dark", desc: "OLED cyan & lime" },
            { id: "calm",  name: "Calm",         desc: "Cream & sage" }
          ].map((t) => `
            <button type="button" class="skin-card${profileData.theme === t.id ? " active" : ""}" data-settings-theme="${t.id}">
              <div class="skin-preview ${t.id}"></div>
              <div>
                <div class="skin-name">${t.name}</div>
                <div class="skin-desc">${t.desc}</div>
              </div>
            </button>
          `).join("")}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid var(--border);padding-top:12px;">
          <div class="pill-scroll-row">
            ${[
              { id: "auto",   label: `Auto (${D.SEASONS[autoSeason].label})` },
              { id: "winter", label: "Winter" },
              { id: "spring", label: "Spring" },
              { id: "summer", label: "Summer" },
              { id: "fall",   label: "Fall" }
            ].map((s) => `
              <button type="button" class="pill-btn${profileData.seasonOverride === s.id ? " active" : ""}" data-season-pick="${s.id}">${s.label}</button>
            `).join("")}
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="low-power-glass-toggle" ${profileData.lowPowerGlass ? "checked" : ""} style="width:18px;height:18px;">
            Battery Saver Blur
          </label>
        </div>
      </article>

      <div class="two-col-grid">
        <!-- 2. Backup & Privacy -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Backup &amp; Privacy</h2>
            <span class="badge">On-Device Only</span>
          </div>

          <div class="privacy-notice">
            Private by design: Your profile, logs, and favorites are stored only on this device (no account or cloud sync). Clearing browser data will erase them — use Export Backup in Settings to save a copy.
          </div>

          <div class="backup-status-line" id="backup-status-line">Last backup: ${esc(lastBackupLabel)}</div>

          <button type="button" class="btn-primary" id="btn-export-json">Save My Backup Copy (JSON)</button>
          <div class="form-grid-2">
            <label class="btn-secondary tall" for="import-backup-file" style="cursor:pointer;text-align:center;">Restore Backup</label>
            <input type="file" id="import-backup-file" accept=".json,.csv,application/json,text/csv" class="sr-only">
            <button type="button" class="btn-secondary tall" id="btn-export-csv">Export CSV</button>
          </div>

          <details class="compact-drawer">
            <summary>
              <span>Advanced: YouTube Data API v3 Key (${profileData.ytApiKey ? "Saved Locally" : "Optional"})</span>
              <span>▾</span>
            </summary>
            <form id="settings-yt-api-key-form" class="compact-drawer-body">
              <p class="card-sub" style="margin:0;">Optional: Paste your own YouTube Data API v3 key so "Find More Videos" can fetch fresh embeddable workouts right inside Browse Workouts. Stored only in this browser's localStorage — never uploaded or committed.</p>
              <input type="password" class="text-input" id="settings-yt-api-key-input" autocomplete="off" spellcheck="false" value="${esc(profileData.ytApiKey || "")}" placeholder="AIza... (local-only key)">
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="submit" class="btn-secondary" style="flex:1;">Save Key Locally</button>
                ${profileData.ytApiKey ? `<button type="button" class="btn-ghost" data-clear-yt-api-key="1">Remove Key</button>` : ""}
              </div>
            </form>
          </details>
        </article>

        <!-- 3. Local Device Profiles (Shared iPad) -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Profiles on This Device</h2>
            <button type="button" class="btn-secondary" id="btn-add-local-profile" style="min-height:38px;">+ Add Profile</button>
          </div>

          <div class="profile-list">
            ${meta.profiles.map((p) => {
              const isActive = p.id === profileMeta.id;
              const pData = S.loadProfileData(p.id, p.mode, p.coachPref);
              return `
                <div class="profile-row${isActive ? " active" : ""}">
                  <div>
                    <strong style="font-size:14px;">${esc(p.displayName)}</strong>
                    <div class="card-sub" style="margin:2px 0 0;">${p.mode === "youth" ? "Youth" : "Adult"} · ${esc(p.coachPref)} · ${esc(pData.theme)}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    ${isActive ? `<span class="badge accent">Active</span>` : `<button type="button" class="btn-secondary" data-switch-profile="${p.id}" style="min-height:36px;">Switch</button>`}
                    ${meta.profiles.length > 1 ? `<button type="button" class="btn-ghost" data-delete-profile="${p.id}">Delete</button>` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <!-- Edit & Safe Destructive Reset tucked cleanly inside expandable drawer -->
          <details class="compact-drawer">
            <summary><span>Edit or Reset Profile</span><span>▾</span></summary>
            <form id="edit-profile-form" class="compact-drawer-body">
              <div class="form-grid-3">
                <div class="field-group"><label class="field-label" for="ep-name">Name (local)</label><input type="text" class="text-input" id="ep-name" maxlength="28" value="${esc(profileMeta.displayName)}"></div>
                <div class="field-group">
                  <label class="field-label" for="ep-mode">Mode</label>
                  <select class="select-input" id="ep-mode">
                    <option value="adult"${profileMeta.mode === "adult" ? " selected" : ""}>Adult</option>
                    <option value="youth"${profileMeta.mode === "youth" ? " selected" : ""}>Youth</option>
                  </select>
                </div>
                <div class="field-group">
                  <label class="field-label" for="ep-coach">Coach</label>
                  <select class="select-input" id="ep-coach">
                    <option value="mix"${profileMeta.coachPref === "mix" ? " selected" : ""}>Mix</option>
                    <option value="female"${profileMeta.coachPref === "female" ? " selected" : ""}>Female</option>
                    <option value="male"${profileMeta.coachPref === "male" ? " selected" : ""}>Male</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn-secondary">Save Changes</button>
              <div class="form-grid-2" style="padding-top:8px;border-top:1px solid var(--border);">
                <button type="button" class="btn-danger" id="btn-reset-profile">Reset This Profile</button>
                <button type="button" class="btn-danger" id="btn-reset-device">Reset All Profiles</button>
              </div>
            </form>
          </details>
        </article>
      </div>
    `;
  }

  // ---------- Option A: Browse-First Home, 7-Day Schedule Strip, 3D Guided & Fill Screen ----------
  function getTodayWeekday() {
    const idx = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
    return D.WEEK_DAYS[idx] || "Mon";
  }

  function getActiveDayKey() {
    return ui.selectedDay && D.WEEK_DAYS.includes(ui.selectedDay) ? ui.selectedDay : getTodayWeekday();
  }

  function getWeekDateMap() {
    const today = new Date();
    const dow = (today.getDay() + 6) % 7;
    const mon = new Date(today);
    mon.setDate(today.getDate() - dow);
    const map = {};
    D.WEEK_DAYS.forEach((day, i) => {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      map[day] = S.todayKey(d);
    });
    return map;
  }

  function is3DSessionId(id) {
    return typeof id === "string" && D.GUIDED_3D_SESSIONS.some((s) => s.id === id);
  }

  function getActiveHomeMode() {
    const isYouth = profileMeta && profileMeta.mode === "youth";
    const m = profileData && profileData.workoutMode;
    if (["youtube", "3d", "favorites"].includes(m)) return m;
    return isYouth ? "3d" : "youtube";
  }

  function setFillScreen(on) {
    const next = Boolean(on);
    ui.fillScreen = next;
    document.body.classList.toggle("has-fill-screen", next);
    const shell = document.getElementById("active-session-shell");
    if (shell) shell.classList.toggle("is-fill-screen", next);
    document.querySelectorAll("[data-toggle-fill-screen]").forEach((btn) => {
      btn.classList.toggle("active", next);
      btn.setAttribute("aria-pressed", next ? "true" : "false");
      btn.textContent = next ? "✕ Exit Fill Screen" : "⛶ Fill Screen";
    });
    if (next) {
      const toast = document.getElementById("undo-toast");
      if (toast) toast.hidden = true;
      syncWakeLock(false);
    }
    if (ui.guidedActive) {
      setTimeout(() => { window.dispatchEvent(new Event("resize")); }, 60);
    }
  }

  function get3DSessionsForFocus(focusId) {
    const isYouth = profileMeta && profileMeta.mode === "youth";
    const pool = D.GUIDED_3D_SESSIONS.filter((s) => D.isWorkoutAllowedForMode(s, profileMeta.mode));
    const focus = focusId || "full";
    let matched = pool.filter((s) => {
      if (focus === "recovery") return s.workoutType === "mobility";
      if (focus === "core") return s.workoutType === "core";
      if (focus === "cardio") return s.workoutType === "hiit" || s.id === "g3d-legs-15";
      if (focus === "upper") return s.id === "g3d-upper-15" || s.id === "g3d-full-20";
      if (focus === "legs") return s.id === "g3d-legs-15" || s.id === "g3d-youth-split-20";
      return s.id === "g3d-full-20" || s.id === "g3d-youth-split-20" || s.id === "g3d-full-30";
    });
    if (!matched.length) matched = pool;
    if (isYouth) {
      matched = matched.slice().sort((a, b) => (a.audience === "youth" ? -1 : 0) - (b.audience === "youth" ? -1 : 0));
    }
    return matched;
  }

  function resolveAssignedWorkoutsForDay(dayKey, preferMode) {
    const dp = (profileData.customWeeklyPlan && profileData.customWeeklyPlan[dayKey]) || { focus: "full", items: [] };
    const focus = dp.focus || "full";
    const swapOff = Math.abs(Number(dp.swapOffset) || 0);
    const pinned = [];

    if (Array.isArray(dp.items) && dp.items.length) {
      dp.items.forEach((it) => {
        if (it.type === "3d") {
          const s = D.GUIDED_3D_SESSIONS.find((x) => x.id === it.refId);
          if (s && D.isWorkoutAllowedForMode(s, profileMeta.mode)) pinned.push(s);
        } else if (it.type === "youtube") {
          const w = D.getAllWorkouts(profileData.customVideos).find((x) => x.id === it.refId);
          if (w && D.isWorkoutAllowedForMode(w, profileMeta.mode)) pinned.push(w);
        }
      });
    }
    if (pinned.length) {
      return { items: pinned, isPinned: true, focus, canSwap: true };
    }

    const mode = preferMode || (getActiveHomeMode() === "3d" ? "3d" : "youtube");
    if (mode === "3d") {
      const list = get3DSessionsForFocus(focus);
      return { items: list.length ? [list[swapOff % list.length]] : [], isPinned: false, focus, canSwap: list.length > 1 };
    }

    const ytList = D.getWorkoutsForFocus(focus, profileMeta.mode, profileMeta.coachPref, profileData.customVideos);
    if (ytList.length) {
      return { items: [ytList[swapOff % ytList.length]], isPinned: false, focus, canSwap: ytList.length > 1 };
    }
    // Youth mode safety: never pull Adult YouTube videos — seamlessly suggest matching 3D Guided session
    const g3dList = get3DSessionsForFocus(focus);
    return { items: g3dList.length ? [g3dList[swapOff % g3dList.length]] : [], isPinned: false, focus, canSwap: g3dList.length > 1 };
  }

  function render3DSessionPosterSvg(session) {
    const typeMeta = D.getWorkoutTypeMeta(session.workoutType || session.category);
    const drillCount = (session.exerciseIds || []).length;
    const paletteMap = {
      core:     ["#0F2537", "#1D4E68", "#5EF2D6"],
      mobility: ["#142A32", "#26595A", "#7EE8C2"],
      hiit:     ["#271936", "#4B2761", "#F5BC4A"],
      strength: ["#0F1E36", "#1D3B66", "#5EF2D6"]
    };
    const [c1, c2, acc] = paletteMap[session.workoutType] || paletteMap.strength;
    return `
      <svg class="browse-3d-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="g3d-${esc(session.id)}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </linearGradient>
          <radialGradient id="glow-${esc(session.id)}" cx="50%" cy="46%" r="48%">
            <stop offset="0%" stop-color="${acc}" stop-opacity="0.30"/>
            <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#g3d-${esc(session.id)})"/>
        <rect width="640" height="360" fill="url(#glow-${esc(session.id)})"/>
        <ellipse cx="320" cy="272" rx="150" ry="26" fill="none" stroke="${acc}" stroke-opacity="0.28" stroke-width="2"/>
        <ellipse cx="320" cy="272" rx="92" ry="15" fill="${acc}" fill-opacity="0.12"/>
        <!-- Minimalist 3D athletic figure silhouette -->
        <circle cx="320" cy="96" r="20" fill="${acc}" fill-opacity="0.9"/>
        <path d="M320 122 L320 192 M276 144 L320 136 L364 144 M320 192 L292 256 M320 192 L348 256" stroke="#F4F8FD" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="276" cy="144" r="6" fill="${acc}"/>
        <circle cx="364" cy="144" r="6" fill="${acc}"/>
        <circle cx="292" cy="256" r="6" fill="${acc}"/>
        <circle cx="348" cy="256" r="6" fill="${acc}"/>
        <rect x="20" y="18" width="128" height="30" rx="15" fill="rgba(7,12,22,0.72)" stroke="${acc}" stroke-opacity="0.45"/>
        <text x="84" y="38" fill="${acc}" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="800" text-anchor="middle">3D · ${drillCount} DRILLS</text>
        <text x="616" y="338" fill="rgba(244,248,253,0.72)" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="700" text-anchor="end">${esc(typeMeta.label.toUpperCase())}</text>
      </svg>
    `;
  }

  // ---------- Unified Multi-Video & 3D Guided Browse Grid (YouTube | 3D Guided | Favorites) ----------
  function renderWorkoutCardHTML(w) {
    if (w && w.source === "3d") return render3DSessionCardHTML(w);
    const isFav = profileData.favorites.includes(w.id);
    const typeMeta = D.getWorkoutTypeMeta(w.workoutType || w.category);
    const bullets = Array.isArray(w.exercises) && w.exercises.length
      ? w.exercises.slice(0, 5)
      : [w.cues || "Guided workout video"];

    return `
      <article class="browse-card" data-preview-workout="${esc(w.id)}" tabindex="0" role="button" aria-label="Preview ${esc(w.title)}">
        <div class="browse-thumb-wrap">
          <img src="${ytThumb(w.ytId)}" alt="${esc(w.title)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallbackPosterSvg(w.title)}';">
          <div class="browse-thumb-badges">
            <span class="browse-badge-dark">${w.minutes} min</span>
            <span class="browse-badge-accent">${esc(typeMeta.label)}</span>
          </div>
          <button type="button" class="browse-fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(w.id)}" aria-label="${isFav ? "Remove from Favorites" : "Add to Favorites"}" aria-pressed="${isFav ? "true" : "false"}">
            ${isFav ? "♥" : "♡"}
          </button>
        </div>
        <div class="browse-card-body">
          <div class="browse-channel-row">
            <span class="browse-channel-name">${esc(w.creator)}</span>
            ${w.trustedTop10 ? `<span class="browse-top10-dot">Top 10</span>` : ""}
          </div>
          <h3 class="browse-card-title">${esc(w.title)}</h3>
          <ul class="browse-exercise-list">
            ${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
          </ul>
          <div class="browse-card-footer">
            <span class="browse-preview-cta">Preview &amp; Breakdown →</span>
          </div>
        </div>
      </article>
    `;
  }

  function render3DSessionCardHTML(s) {
    const isFav = profileData.favorites.includes(s.id);
    const typeMeta = D.getWorkoutTypeMeta(s.workoutType || s.category);
    const bullets = Array.isArray(s.exercises) && s.exercises.length ? s.exercises.slice(0, 5) : [];

    return `
      <article class="browse-card browse-card-3d" data-preview-workout="${esc(s.id)}" tabindex="0" role="button" aria-label="Preview 3D session: ${esc(s.title)}">
        <div class="browse-thumb-wrap browse-3d-thumb-wrap">
          ${render3DSessionPosterSvg(s)}
          <div class="browse-thumb-badges">
            <span class="browse-badge-dark">${s.minutes} min</span>
            <span class="browse-badge-accent">${esc(typeMeta.label)}</span>
          </div>
          <button type="button" class="browse-fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(s.id)}" aria-label="${isFav ? "Remove from Favorites" : "Add to Favorites"}" aria-pressed="${isFav ? "true" : "false"}">
            ${isFav ? "♥" : "♡"}
          </button>
        </div>
        <div class="browse-card-body">
          <div class="browse-channel-row">
            <span class="browse-channel-name">${esc(s.creator || "3D Guided")}</span>
            <span class="browse-top10-dot">3D Model</span>
          </div>
          <h3 class="browse-card-title">${esc(s.title)}</h3>
          <ul class="browse-exercise-list">
            ${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
          </ul>
          <div class="browse-card-footer">
            <span class="browse-preview-cta">Preview 3D &amp; Breakdown →</span>
          </div>
        </div>
      </article>
    `;
  }

  function getBrowseFilterState(scope) {
    if (scope === "favorites") return { duration: ui.favDuration, type: ui.favType };
    if (scope === "3d") return { duration: ui.browse3dDuration, type: ui.browse3dType };
    return { duration: ui.browseDuration, type: ui.browseType };
  }

  function renderBrowseSectionHTML(scope) {
    const isFavScope = scope === "favorites";
    const is3DScope = scope === "3d";
    const isYTScope = scope === "youtube";
    const { duration: activeDur, type: activeType } = getBrowseFilterState(scope);

    let filtered = [];
    if (isFavScope) {
      filtered = D.getAllFavoritesStrict({
        mode: profileMeta.mode,
        duration: activeDur,
        type: activeType,
        favorites: profileData.favorites,
        customVideos: profileData.customVideos
      });
    } else if (is3DScope) {
      filtered = D.filter3DSessionsStrict({
        mode: profileMeta.mode,
        duration: activeDur,
        type: activeType
      });
    } else {
      filtered = D.filterWorkoutsStrict({
        mode: profileMeta.mode,
        duration: activeDur,
        type: activeType,
        favoritesOnly: false,
        favorites: profileData.favorites,
        customVideos: profileData.customVideos
      });
    }

    const durLabel = activeDur === "all" ? "" : `${activeDur} min`;
    const typeLabel = activeType === "all" ? "" : D.getWorkoutTypeMeta(activeType).label;
    const comboDesc = [durLabel, typeLabel].filter(Boolean).join(" • ");
    const findMoreUrl = D.buildFindMoreYouTubeUrl({ duration: activeDur, type: activeType, mode: profileMeta.mode });
    const hasApiKey = Boolean(profileData.ytApiKey && profileData.ytApiKey.trim());
    const heading = isFavScope ? "Your Saved Favorites" : (is3DScope ? "Browse 3D Guided Workouts" : "Browse Workouts");
    const unitNoun = is3DScope ? (filtered.length === 1 ? "3D session" : "3D sessions") : (isFavScope ? (filtered.length === 1 ? "saved workout" : "saved workouts") : (filtered.length === 1 ? "video" : "videos"));
    const customDefaultDur = activeDur !== "all" ? Number(activeDur) : 20;
    const customDefaultType = activeType !== "all" ? activeType : "strength";

    const findMoreButtonHTML = isYTScope ? (
      hasApiKey
        ? `<button type="button" class="btn-secondary find-more-btn" data-fetch-yt-api="1" ${ui.ytApiBusy ? "disabled" : ""}>${ui.ytApiBusy ? "Searching…" : "🔍 Find More Videos"}</button>`
        : `<a href="${esc(findMoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary find-more-btn" data-find-more-open-drawer="1">🔍 Find More Videos ↗</a>`
    ) : "";

    return `
      <section class="browse-section" id="browse-workouts-section" aria-label="${esc(heading)}">
        <div class="browse-header-row">
          <div>
            <h2 class="card-title" style="font-size:20px;">${esc(heading)}</h2>
            <p class="card-sub" style="margin:2px 0 0;">
              ${filtered.length} ${unitNoun}${comboDesc ? ` matching ${esc(comboDesc)}` : ""} · Tap any card to preview
            </p>
          </div>
          <div class="browse-header-actions">
            ${(activeDur !== "all" || activeType !== "all") ? `
              <button type="button" class="btn-ghost" data-clear-browse-filters="${scope}">Clear Filters</button>
            ` : ""}
            ${findMoreButtonHTML}
            ${isYTScope ? `
              <button type="button" class="btn-secondary" data-toggle-add-custom="1" aria-expanded="${ui.addCustomOpen ? "true" : "false"}">
                ${ui.addCustomOpen ? "Close Custom Form" : "+ Add Custom URL"}
              </button>
            ` : ""}
          </div>
        </div>

        ${isYTScope && ui.addCustomOpen ? `
          <form id="browse-add-custom-form" class="card custom-video-form">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div class="card-title" style="font-size:16px;">Add Custom YouTube Workout</div>
              <a href="${esc(findMoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost">Open YouTube Search ↗</a>
            </div>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="custom-yt-url">YouTube URL</label>
                <input type="url" id="custom-yt-url" class="text-input" required placeholder="https://www.youtube.com/watch?v=...">
              </div>
              <div class="field-group">
                <label class="field-label" for="custom-yt-title">Workout Title (optional)</label>
                <input type="text" id="custom-yt-title" class="text-input" maxlength="80" placeholder="e.g. 20-Min Kettlebell Flow">
              </div>
              <div class="field-group">
                <label class="field-label" for="custom-yt-duration">Duration</label>
                <select id="custom-yt-duration" class="select-input">
                  ${D.DURATION_FILTERS.filter((d) => d.id !== "all").map((d) => `<option value="${d.id}" ${d.id === customDefaultDur ? "selected" : ""}>${d.label}</option>`).join("")}
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="custom-yt-type">Workout Type</label>
                <select id="custom-yt-type" class="select-input">
                  ${D.TYPE_FILTERS.filter((t) => t.id !== "all").map((t) => `<option value="${t.id}" ${t.id === customDefaultType ? "selected" : ""}>${t.label}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="custom-yt-bullets">Exercise Bullets (optional — one per line)</label>
              <textarea id="custom-yt-bullets" class="text-input" rows="3" placeholder="Dynamic warm-up&#10;Goblet squats &amp; push-ups&#10;Core finisher + stretch"></textarea>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <button type="submit" class="btn-primary" style="flex:1;min-width:180px;">Save Custom Workout</button>
              <button type="button" class="btn-secondary tall" data-toggle-add-custom="1">Cancel</button>
            </div>
          </form>
        ` : ""}

        ${isYTScope && (ui.ytApiError || ui.ytApiResults.length) ? `
          <div class="card find-more-results">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:14px;">YouTube API Search Results${comboDesc ? ` (${esc(comboDesc)})` : ""}</strong>
              <div style="display:flex;gap:8px;align-items:center;">
                <a href="${esc(findMoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost">Open on YouTube ↗</a>
                <button type="button" class="btn-ghost" data-clear-yt-api-results="1">Dismiss</button>
              </div>
            </div>
            ${ui.ytApiError ? `<p class="card-sub" style="margin:0;color:var(--status-warn);">${esc(ui.ytApiError)}</p>` : ""}
            ${ui.ytApiResults.length ? `
              <div class="find-more-grid">
                ${ui.ytApiResults.map((item, idx) => `
                  <div class="find-more-item">
                    <img src="${ytThumb(item.ytId)}" alt="${esc(item.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackPosterSvg(item.title)}';">
                    <div class="find-more-item-body">
                      <div class="find-more-item-channel">${esc(item.creator)}</div>
                      <div class="find-more-item-title">${esc(item.title)}</div>
                      <button type="button" class="btn-secondary" data-add-yt-api-result="${idx}" style="min-height:40px;">+ Add &amp; Preview</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        ` : ""}

        <!-- Strict Duration Filter Chips (44px+ tap target) -->
        <div class="filter-bar-group">
          <div class="filter-bar-label">Duration</div>
          <div class="filter-chip-row" role="group" aria-label="Filter by duration">
            ${D.DURATION_FILTERS.map((d) => {
              const isAct = String(activeDur) === String(d.id);
              return `<button type="button" class="filter-chip${isAct ? " active" : ""}" data-browse-dur="${d.id}" data-filter-scope="${scope}" aria-pressed="${isAct ? "true" : "false"}">${esc(d.label)}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- Strict Workout Type Filter Chips (44px+ tap target) -->
        <div class="filter-bar-group">
          <div class="filter-bar-label">Workout Type</div>
          <div class="filter-chip-row" role="group" aria-label="Filter by workout type">
            ${D.TYPE_FILTERS.map((t) => {
              const isAct = activeType === t.id;
              return `<button type="button" class="filter-chip${isAct ? " active" : ""}" data-browse-type="${t.id}" data-filter-scope="${scope}" aria-pressed="${isAct ? "true" : "false"}">${esc(t.label)}</button>`;
            }).join("")}
          </div>
        </div>

        ${filtered.length ? `
          <div class="workout-browse-grid">
            ${filtered.map(renderWorkoutCardHTML).join("")}
          </div>
        ` : `
          <div class="card browse-empty-state">
            <div style="font-size:16px;font-weight:800;">
              ${isFavScope && activeDur === "all" && activeType === "all"
                ? "No saved favorites yet"
                : `No ${comboDesc ? `${esc(comboDesc)} ` : ""}${is3DScope ? "3D sessions" : "workouts"} found`}
            </div>
            <p class="card-sub" style="margin:0;">
              ${isFavScope && activeDur === "all" && activeType === "all"
                ? "Tap the ♡ heart icon on any YouTube or 3D Guided card to save your favorites for this profile."
                : "Strict filtering only shows exact duration and workout type matches. Clear filters or find more videos on YouTube."}
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              ${(activeDur !== "all" || activeType !== "all") ? `
                <button type="button" class="btn-primary" style="width:auto;min-width:170px;" data-clear-browse-filters="${scope}">Clear Filters</button>
              ` : `
                <button type="button" class="btn-primary" style="width:auto;min-width:170px;" data-home-mode="${profileMeta.mode === "youth" ? "3d" : "youtube"}">Browse Workouts</button>
              `}
              ${isYTScope ? `
                <a href="${esc(findMoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary tall" data-find-more-open-drawer="1" style="text-decoration:none;">🔍 Find More on YouTube ↗</a>
              ` : ""}
            </div>
          </div>
        `}
      </section>
    `;
  }

  // ---------- Unified Preview & Select Modal (Supports BOTH YouTube & 3D Guided) ----------
  function openPreviewModal(workoutId, preserveTimestamp) {
    const is3D = is3DSessionId(workoutId);
    const item = is3D ? D.get3DSessionById(workoutId) : D.getWorkoutById(workoutId, profileData.customVideos);
    if (!item) return;

    ui.previewWorkoutId = item.id;
    const modal = document.getElementById("preview-modal");
    const box = document.getElementById("preview-modal-content");
    if (!modal || !box) return;

    const isFav = profileData.favorites.includes(item.id);
    const typeMeta = D.getWorkoutTypeMeta(item.workoutType || item.category);
    const bd = item.breakdown || { warmup: "2–3 min warm-up", main: item.cues || "Main workout", cooldown: "2 min cool-down" };
    const exercises = Array.isArray(item.exercises) && item.exercises.length ? item.exercises : [item.cues || "Guided workout"];
    const activeDay = getActiveDayKey();

    if (ui.ytPreviewPlayer) { try { ui.ytPreviewPlayer.destroy(); } catch (_) {} ui.ytPreviewPlayer = null; }

    const assignDayHTML = `
      <div class="preview-assign-row">
        <span class="field-label" style="margin:0;">Schedule on 7-Day Strip:</span>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="preview-assign-day-select" class="select-input" aria-label="Choose day of week" style="width:auto;min-height:42px;padding:6px 12px;">
            ${D.WEEK_DAYS.map((d) => `<option value="${d}"${d === activeDay ? " selected" : ""}>${d}</option>`).join("")}
          </select>
          <button type="button" class="btn-secondary" data-assign-preview-day="${esc(item.id)}" style="min-height:42px;">Assign to Day</button>
        </div>
      </div>
    `;

    if (is3D) {
      destroy3DViewer();
      const drillIds = Array.isArray(item.exerciseIds) && item.exerciseIds.length ? item.exerciseIds : ["squat"];
      if (!drillIds.includes(profileData.splitMixer.activeExerciseId)) {
        profileData.splitMixer.activeExerciseId = drillIds[0];
        resetViewerTransientState();
      }

      box.innerHTML = `
        <div class="preview-header">
          <div>
            <div class="today-card-badges" style="margin-bottom:6px;">
              <span class="badge accent">${item.minutes} min</span>
              <span class="badge">${esc(typeMeta.label)}</span>
              <span class="badge">3D Guided · ${drillIds.length} drills</span>
            </div>
            <h2 class="card-title" id="preview-heading" style="font-size:20px;">${esc(item.title)}</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(item.id)}" aria-label="${isFav ? "Remove from Favorites" : "Save to Favorites"}" title="Save Favorite">
              ${isFav ? "♥" : "♡"}
            </button>
            <button type="button" class="icon-btn" data-close-preview="1" aria-label="Close preview">×</button>
          </div>
        </div>

        ${render3DPanelHTML(false)}

        <div class="pill-scroll-row" aria-label="Session 3D drills">
          ${drillIds.map((exId, idx) => {
            const ex = D.getExerciseById(exId);
            const active = ex.id === profileData.splitMixer.activeExerciseId;
            return `<button type="button" class="pill-btn${active ? " active" : ""}" data-select-ex="${esc(ex.id)}">${idx + 1}. ${esc(ex.name.split(" ").slice(-2).join(" "))}</button>`;
          }).join("")}
        </div>

        <div class="preview-breakdown-card">
          <div class="field-label" style="margin-bottom:8px;">3D Session Breakdown</div>
          <ul class="preview-breakdown-list">
            <li><strong>Warm-Up:</strong> ${esc(bd.warmup)}</li>
            <li><strong>Main Workout:</strong> ${esc(bd.main)}</li>
            <li><strong>Cool-Down:</strong> ${esc(bd.cooldown)}</li>
          </ul>
          <div class="field-label" style="margin:10px 0 6px;">Included Drills</div>
          <ul class="browse-exercise-list">
            ${exercises.map((txt) => `<li>${esc(txt)}</li>`).join("")}
          </ul>
        </div>

        ${assignDayHTML}

        <div class="preview-actions">
          <button type="button" class="btn-secondary tall" data-close-preview="1">← Back to Selection</button>
          <button type="button" class="btn-primary" data-select-preview-3d="${esc(item.id)}">▶ Select as Workout (${item.minutes} min)</button>
        </div>
      `;

      modal.hidden = false;
      mount3DViewerIfPresent();
      return;
    }

    const startSec = typeof preserveTimestamp === "number" ? preserveTimestamp : (item.minutes <= 10 ? 20 : 45);
    ui.ytStartOffset = startSec;
    const embedUrl = buildYouTubeEmbedUrl(item.ytId, {
      musicMode: Boolean(profileData.musicMode),
      startSec,
      autoplay: typeof preserveTimestamp === "number"
    });

    box.innerHTML = `
      <div class="preview-header">
        <div>
          <div class="today-card-badges" style="margin-bottom:6px;">
            <span class="badge accent">${item.minutes} min</span>
            <span class="badge">${esc(typeMeta.label)}</span>
            <span class="badge">${esc(item.creator)}</span>
          </div>
          <h2 class="card-title" id="preview-heading" style="font-size:20px;">${esc(item.title)}</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(item.id)}" aria-label="${isFav ? "Remove from Favorites" : "Save to Favorites"}" title="Save Favorite">
            ${isFav ? "♥" : "♡"}
          </button>
          <button type="button" class="icon-btn" data-close-preview="1" aria-label="Close preview">×</button>
        </div>
      </div>

      <div class="video-stage preview-video-stage">
        <iframe id="preview-yt-iframe" src="${embedUrl}" title="Preview: ${esc(item.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
      </div>

      ${renderMusicModeControlsHTML("preview")}

      <div class="preview-breakdown-card">
        <div class="field-label" style="margin-bottom:8px;">Workout Breakdown</div>
        <ul class="preview-breakdown-list">
          <li><strong>Warm-Up:</strong> ${esc(bd.warmup)}</li>
          <li><strong>Main Workout:</strong> ${esc(bd.main)}</li>
          <li><strong>Cool-Down:</strong> ${esc(bd.cooldown)}</li>
        </ul>
        <div class="field-label" style="margin:10px 0 6px;">Exercises &amp; Segments</div>
        <ul class="browse-exercise-list">
          ${exercises.map((txt) => `<li>${esc(txt)}</li>`).join("")}
        </ul>
      </div>

      ${assignDayHTML}

      <div class="preview-actions">
        <button type="button" class="btn-secondary tall" data-close-preview="1">← Back to Selection</button>
        <button type="button" class="btn-primary" data-select-preview-workout="${esc(item.id)}">▶ Select as Workout (${item.minutes} min)</button>
      </div>
    `;

    modal.hidden = false;
    ensureYouTubeIframeAPI();
    attachYouTubePlayers();
  }

  function closePreviewModal() {
    const was3D = is3DSessionId(ui.previewWorkoutId);
    ui.previewWorkoutId = null;
    if (ui.ytPreviewPlayer) { try { ui.ytPreviewPlayer.destroy(); } catch (_) {} ui.ytPreviewPlayer = null; }
    if (was3D) destroy3DViewer();
    const modal = document.getElementById("preview-modal");
    const box = document.getElementById("preview-modal-content");
    if (box) box.innerHTML = "";
    if (modal) modal.hidden = true;
    if (was3D && ui.guidedActive) {
      mount3DViewerIfPresent();
    }
  }

  function startWorkoutItem(itemId) {
    if (is3DSessionId(itemId)) {
      const s = D.get3DSessionById(itemId);
      closePreviewModal();
      profileData.workoutMode = "3d";
      ui.lastBrowseMode = "3d";
      ui.active3DSessionId = s.id;
      if (s.exerciseIds && s.exerciseIds.length) {
        profileData.splitMixer.activeExerciseId = s.exerciseIds[0];
        resetViewerTransientState();
      }
      ui.view = "home";
      ui.playerActive = false;
      ui.guidedActive = true;
      ui.fillScreen = false;
      document.body.classList.remove("has-fill-screen");
      ui.timerSeconds = 0;
      destroyYouTubePlayerHandles();
      if (DEV.bt.connected) DEV.resetBluetoothSessionStats();
      startTimer();
      persistProfile();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const w = D.getWorkoutById(itemId, profileData.customVideos);
    if (!w) return;
    closePreviewModal();
    profileData.workoutMode = "youtube";
    ui.lastBrowseMode = "youtube";
    profileData.selectedWorkoutId = w.id;
    ui.activeWorkoutId = w.id;
    ui.view = "home";
    ui.ytStartOffset = 0;
    ui.playerActive = true;
    ui.guidedActive = false;
    ui.fillScreen = false;
    document.body.classList.remove("has-fill-screen");
    ui.timerSeconds = 0;
    if (DEV.bt.connected) DEV.resetBluetoothSessionStats();
    startTimer();
    persistProfile();
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function fetchYouTubeApiVideos() {
    const apiKey = (profileData && profileData.ytApiKey || "").trim();
    if (!apiKey) return;
    const { duration, type } = getBrowseFilterState("youtube");
    const parts = [];
    if (duration && duration !== "all") parts.push(`${duration} min`);
    if (type && type !== "all") parts.push(D.getWorkoutTypeMeta(type).label.toLowerCase());
    if (profileMeta.mode === "youth") parts.push("youth beginner bodyweight");
    parts.push("workout follow along");
    const q = parts.join(" ");

    ui.ytApiBusy = true;
    ui.ytApiError = "";
    renderOptionAHome();

    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=6&q=${encodeURIComponent(q)}&key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url);
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`YouTube API returned ${res.status}${errText.includes("quota") ? " (quota exceeded)" : ""}.`);
      }
      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];
      ui.ytApiResults = items
        .filter((it) => it && it.id && it.id.videoId && it.snippet)
        .map((it) => ({
          ytId: it.id.videoId,
          title: it.snippet.title || "YouTube Workout",
          creator: it.snippet.channelTitle || "YouTube",
          description: it.snippet.description || ""
        }));
      if (!ui.ytApiResults.length) {
        ui.ytApiError = "No embeddable videos returned for those filters. Try opening YouTube Search directly.";
      }
    } catch (err) {
      ui.ytApiError = `${err && err.message ? err.message : "Could not reach YouTube API."} You can still use Open on YouTube ↗ and paste any link.`;
    } finally {
      ui.ytApiBusy = false;
      renderOptionAHome();
    }
  }

  // ---------- Active Workout Player (ONLY shown when a workout is actively running; supports Fill Screen) ----------
  function renderActiveWorkoutPlayerHTML() {
    const btSnap = DEV.getBluetoothSnapshot();

    if (ui.playerActive) {
      const w = D.getWorkoutById(ui.activeWorkoutId || profileData.selectedWorkoutId, profileData.customVideos);
      const isFav = profileData.favorites.includes(w.id);
      const typeMeta = D.getWorkoutTypeMeta(w.workoutType || w.category);
      const musicOn = Boolean(profileData.musicMode);
      const embedUrl = buildYouTubeEmbedUrl(w.ytId, {
        musicMode: musicOn,
        startSec: ui.ytStartOffset || 0,
        autoplay: true
      });
      if (ui.ytPlayer) {
        try { ui.ytPlayer.destroy(); } catch (_) {}
        ui.ytPlayer = null;
      }

      return `
        <section class="card active-player-shell${ui.fillScreen ? " is-fill-screen" : ""}" id="active-session-shell" aria-label="Active Workout Session">
          <div class="active-player-header">
            <div class="today-card-badges">
              <span class="badge accent">LIVE · ${w.minutes} min</span>
              <span class="badge">${esc(typeMeta.label)}</span>
              <span class="badge">${esc(w.creator)}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(w.id)}" aria-label="${isFav ? "Remove from Favorites" : "Save to Favorites"}">${isFav ? "♥" : "♡"}</button>
              <button type="button" class="btn-secondary" data-stop-player="1" style="min-height:40px;">Close</button>
            </div>
          </div>

          <h2 class="active-player-title">${esc(w.title)}</h2>

          <div class="video-stage active-video-stage">
            <iframe id="active-yt-iframe" src="${embedUrl}" title="${esc(w.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
          </div>

          <!-- Compact Floating Overlay Bar in Fill Screen / Docked Control Bar in Normal View -->
          <div class="active-player-overlay-bar" id="active-player-overlay-bar">
            <div class="overlay-bar-left">
              <button type="button" class="fill-screen-btn${ui.fillScreen ? " active" : ""}" data-toggle-fill-screen="1" aria-pressed="${ui.fillScreen ? "true" : "false"}">
                ${ui.fillScreen ? "✕ Exit Fill Screen" : "⛶ Fill Screen"}
              </button>
              <span class="session-timer-clock tabular" id="live-timer-clock">${formatTimer(ui.timerSeconds)}</span>
              ${btSnap.connected && btSnap.currentBpm ? `<span class="badge accent">♥ ${btSnap.currentBpm} BPM</span>` : ""}
            </div>
            <div class="overlay-bar-right">
              <button type="button" class="music-mode-btn compact${musicOn ? " active" : ""}" data-toggle-music-mode="active" aria-pressed="${musicOn ? "true" : "false"}">
                <span aria-hidden="true">🎵</span>
                <span>Music: ${musicOn ? "ON" : "OFF"}</span>
              </button>
              <button type="button" class="wake-lock-btn${ui.manualWakeLock ? " active" : ""}" data-toggle-wake-lock="1" aria-pressed="${ui.manualWakeLock ? "true" : "false"}">
                <span class="wake-lock-icon" aria-hidden="true">☀</span>
                <span class="wake-lock-label">${ui.manualWakeLock ? "Screen Awake ON" : "Keep Awake"}</span>
              </button>
              <button type="button" class="btn-secondary" data-timer-toggle="1">${ui.timerRunning ? "Pause" : "Resume"}</button>
              <button type="button" class="btn-primary overlay-done-btn" data-complete-home-yt="${esc(w.id)}">✓ Done</button>
            </div>
          </div>

          ${musicOn ? `
            <div class="music-mode-badge active-player-extra" role="status">
              Video muted • Captions ON — play YouTube Music in background
              ${sanitizeExternalUrl(profileData.musicPlaylistUrl)
                ? ` · <a href="${esc(sanitizeExternalUrl(profileData.musicPlaylistUrl))}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">Open My Playlist ↗</a>`
                : ` · <a href="https://music.youtube.com" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">YouTube Music ↗</a>`}
            </div>
          ` : `
            <div class="card-sub active-player-extra" style="margin:0;">Tip: Use <strong>Fill Screen</strong> instead of native fullscreen so Keep Awake stays active on iPad &amp; iPhone.</div>
          `}
        </section>
      `;
    }

    if (ui.guidedActive) {
      const s = D.get3DSessionById(ui.active3DSessionId || (profileMeta.mode === "youth" ? "g3d-youth-split-20" : "g3d-full-20"));
      const isFav = profileData.favorites.includes(s.id);
      const isYouthSplit = profileMeta.mode === "youth" || s.id === "g3d-youth-split-20";
      const drillList = isYouthSplit
        ? D.buildSplitQueue(profileData.splitMixer.mode, profileData.splitMixer.swapOrder)
        : (s.exerciseIds || []).map((id) => D.getExerciseById(id));
      if (drillList.length && !drillList.some((e) => e.id === profileData.splitMixer.activeExerciseId)) {
        profileData.splitMixer.activeExerciseId = drillList[0].id;
      }
      const doneSet = new Set(profileData.splitMixer.completedIds || []);

      return `
        <section class="card active-player-shell${ui.fillScreen ? " is-fill-screen" : ""}" id="active-session-shell" aria-label="Active 3D Guided Session">
          <div class="active-player-header">
            <div class="today-card-badges">
              <span class="badge accent">3D GUIDED · ${s.minutes} min</span>
              <span class="badge">${drillList.length} drills</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="fav-btn${isFav ? " active" : ""}" data-toggle-fav="${esc(s.id)}" aria-label="${isFav ? "Remove from Favorites" : "Save to Favorites"}">${isFav ? "♥" : "♡"}</button>
              <button type="button" class="btn-secondary" data-stop-guided="1" style="min-height:40px;">Close</button>
            </div>
          </div>

          <h2 class="active-player-title">${esc(s.title)}</h2>

          ${render3DPanelHTML(false)}

          <div class="active-player-overlay-bar" id="active-player-overlay-bar">
            <div class="overlay-bar-left">
              <button type="button" class="fill-screen-btn${ui.fillScreen ? " active" : ""}" data-toggle-fill-screen="1" aria-pressed="${ui.fillScreen ? "true" : "false"}">
                ${ui.fillScreen ? "✕ Exit Fill Screen" : "⛶ Fill Screen"}
              </button>
              <span class="session-timer-clock tabular" id="live-timer-clock">${formatTimer(ui.timerSeconds)}</span>
              ${btSnap.connected && btSnap.currentBpm ? `<span class="badge accent">♥ ${btSnap.currentBpm} BPM</span>` : ""}
            </div>
            <div class="overlay-bar-right">
              <button type="button" class="wake-lock-btn${ui.manualWakeLock ? " active" : ""}" data-toggle-wake-lock="1" aria-pressed="${ui.manualWakeLock ? "true" : "false"}">
                <span class="wake-lock-icon" aria-hidden="true">☀</span>
                <span class="wake-lock-label">${ui.manualWakeLock ? "Screen Awake ON" : "Keep Awake"}</span>
              </button>
              <button type="button" class="btn-secondary" data-timer-toggle="1">${ui.timerRunning ? "Pause" : "Resume"}</button>
              <button type="button" class="btn-primary overlay-done-btn" data-complete-guided="${s.minutes}">✓ Done</button>
            </div>
          </div>

          <div class="active-player-extra">
            ${isYouthSplit ? renderSplitMixerHTML() : `
              <div class="guided-queue-box">
                <div class="field-label" style="margin-bottom:6px;">Session 3D Drill Playlist</div>
                <div class="split-queue">
                  ${drillList.map((ex, i) => {
                    const isActive = ex.id === profileData.splitMixer.activeExerciseId;
                    const isDone = doneSet.has(ex.id);
                    return `
                      <div class="split-block${isActive ? " active" : ""}">
                        <button type="button" class="check-box${isDone ? " done" : ""}" style="width:24px;height:24px;border-radius:7px;" data-split-check="${ex.id}" aria-label="Mark ${esc(ex.name)} complete">
                          ${isDone ? "✓" : ""}
                        </button>
                        <button type="button" class="split-block-btn" data-select-ex="${ex.id}">
                          <div style="font-size:14px;font-weight:700;">${i + 1}. ${esc(ex.name)}</div>
                          <div style="font-size:12px;color:var(--text-muted);">${esc(ex.setsReps)}</div>
                        </button>
                        <span class="badge ${isActive ? "accent" : ""}">${isActive ? "3D" : "View"}</span>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `}
          </div>
        </section>
      `;
    }

    return "";
  }

  // ---------- Upgraded 7-Day Schedule Strip (Shows Assigned Workout + Expandable Day Cards) ----------
  function renderWeekStripHTML(mode) {
    const todayDay = getTodayWeekday();
    const activeDay = getActiveDayKey();
    const weekDates = getWeekDateMap();
    const doneDates = new Set((profileData.sessions || []).map((s) => s.date));
    const preferMode = mode === "3d" ? "3d" : "youtube";
    const activeAssigned = resolveAssignedWorkoutsForDay(activeDay, preferMode);
    const activePrimary = activeAssigned.items[0] || null;
    const activeFocusMeta = D.getFocusMeta(activeAssigned.focus);

    return `
      <section class="week-strip-card" aria-label="7-Day Week Schedule">
        <div class="week-strip-grid">
          ${D.WEEK_DAYS.map((day) => {
            const dp = (profileData.customWeeklyPlan && profileData.customWeeklyPlan[day]) || { focus: "full", items: [] };
            const fMeta = D.getFocusMeta(dp.focus);
            const assigned = resolveAssignedWorkoutsForDay(day, preferMode);
            const primary = assigned.items[0];
            const isToday = day === todayDay;
            const isSelected = day === activeDay;
            const isDone = doneDates.has(weekDates[day]);
            const shortHint = primary
              ? `${primary.minutes}m ${primary.source === "3d" ? "3D" : D.getWorkoutTypeMeta(primary.workoutType || primary.category).label.split("/")[0]}`
              : fMeta.short;
            return `
              <button type="button" class="week-day-pill${isSelected ? " active" : ""}${isToday ? " is-today" : ""}${isDone ? " is-done" : ""}" data-pick-day="${day}" aria-pressed="${isSelected ? "true" : "false"}" aria-expanded="${isSelected && ui.dayPanelOpen ? "true" : "false"}">
                <span class="week-day-name">${day}${isDone ? " ✓" : ""}</span>
                <span class="week-day-focus">${esc(fMeta.short)}</span>
                <span class="week-day-hint">${esc(shortHint)}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${activePrimary && !ui.dayPanelOpen ? `
          <div class="week-active-summary-bar">
            <button type="button" class="week-summary-main" data-toggle-day-panel="1" aria-expanded="${ui.dayPanelOpen ? "true" : "false"}">
              <span class="badge accent">${esc(activeDay)} · ${esc(activeFocusMeta.short)}</span>
              <span class="week-summary-title">${esc(activePrimary.title)}</span>
              <span class="week-summary-meta">${activePrimary.minutes}m${activeAssigned.items.length > 1 ? ` · +${activeAssigned.items.length - 1} more` : ""}</span>
            </button>
            <div class="week-summary-actions">
              <button type="button" class="btn-primary week-mini-start" data-start-day-item="${esc(activePrimary.id)}">▶ Start</button>
              <button type="button" class="btn-secondary week-mini-btn" data-preview-workout="${esc(activePrimary.id)}">Preview</button>
              <button type="button" class="btn-secondary week-mini-btn" data-swap-day="${esc(activeDay)}" title="Swap ${esc(activeDay)}'s workout">↻ Swap</button>
              <button type="button" class="btn-ghost week-mini-toggle" data-toggle-day-panel="1" aria-label="${ui.dayPanelOpen ? "Hide" : "Show"} ${esc(activeDay)} details">${ui.dayPanelOpen ? "▴" : "▾"}</button>
            </div>
          </div>
        ` : ""}

        ${ui.dayPanelOpen ? `
          <div class="week-day-assigned-panel" id="week-day-assigned-panel">
            <div class="week-assigned-header">
              <div>
                <strong style="font-size:14.5px;">${esc(activeDay)} Assigned Workout${activeAssigned.items.length === 1 ? "" : "s"} (${esc(activeFocusMeta.label)})</strong>
                <span class="card-sub" style="margin-left:8px;">${activeAssigned.isPinned ? "Pinned to your schedule" : "Auto-scheduled"}</span>
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                ${activeAssigned.isPinned ? `<button type="button" class="btn-ghost" data-clear-day-pins="${esc(activeDay)}">Reset to Auto</button>` : ""}
                <button type="button" class="btn-ghost" data-close-day-panel="1">Hide ▴</button>
              </div>
            </div>
            <div class="week-assigned-cards">
              ${activeAssigned.items.map((it) => {
                const is3D = it.source === "3d";
                const tMeta = D.getWorkoutTypeMeta(it.workoutType || it.category);
                return `
                  <div class="week-assigned-card">
                    <div class="week-assigned-thumb">
                      ${is3D
                        ? render3DSessionPosterSvg(it)
                        : `<img src="${ytThumb(it.ytId)}" alt="${esc(it.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackPosterSvg(it.title)}';">`}
                    </div>
                    <div class="week-assigned-info">
                      <div class="today-card-badges">
                        <span class="badge accent">${it.minutes} min</span>
                        <span class="badge">${esc(tMeta.label)}</span>
                        <span class="badge">${esc(it.creator)}</span>
                      </div>
                      <div class="week-assigned-title">${esc(it.title)}</div>
                      <div class="week-assigned-bullets">${esc((it.exercises || []).slice(0, 2).join(" · "))}</div>
                    </div>
                    <div class="week-assigned-actions">
                      <button type="button" class="btn-primary" style="min-height:44px;font-size:14px;" data-start-day-item="${esc(it.id)}">▶ Start</button>
                      <button type="button" class="btn-secondary" data-preview-workout="${esc(it.id)}">Preview</button>
                      <button type="button" class="btn-secondary" data-swap-day="${esc(activeDay)}">↻ Swap</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderOptionAHome() {
    const root = document.getElementById("home-today-root");
    if (!root) return;

    const mode = getActiveHomeMode();
    if (mode !== "favorites") ui.lastBrowseMode = mode;
    const activeDay = getActiveDayKey();
    const favCount = getProfileFavoriteCount();

    // 1. 3-Way Mode Switch: YouTube | 3D Guided | Favorites
    const modeSwitchHTML = `
      <div class="home-top-strip">
        <div class="mode-switch-bar" role="tablist" aria-label="Workout browser mode">
          <button type="button" role="tab" class="mode-switch-btn${mode === "youtube" ? " active" : ""}" data-home-mode="youtube" aria-selected="${mode === "youtube" ? "true" : "false"}">YouTube</button>
          <button type="button" role="tab" class="mode-switch-btn${mode === "3d" ? " active" : ""}" data-home-mode="3d" aria-selected="${mode === "3d" ? "true" : "false"}">3D Guided</button>
          <button type="button" role="tab" class="mode-switch-btn${mode === "favorites" ? " active" : ""}" data-home-mode="favorites" aria-selected="${mode === "favorites" ? "true" : "false"}">Favorites (${favCount})</button>
        </div>
      </div>
    `;

    // 2. Active Workout Player (ONLY when actively started — ZERO hero card when browsing!)
    const activePlayerHTML = (ui.playerActive || ui.guidedActive) ? renderActiveWorkoutPlayerHTML() : "";

    // 3. Upgraded 7-Day Schedule Strip
    const weekStripHTML = renderWeekStripHTML(mode);

    // 4. Compact Preferences Drawer (cleanly tucked at bottom)
    const prefsDrawerHTML = `
      <div class="prefs-drawer-wrap">
        <button type="button" class="btn-ghost prefs-trigger" data-toggle-prefs="1" aria-expanded="${ui.prefsOpen ? "true" : "false"}">
          Preferences ${ui.prefsOpen ? "▴" : "▾"}
        </button>
        ${ui.prefsOpen ? `
          <div class="card prefs-drawer-body">
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="pref-default-mode">Default Tab</label>
                <select id="pref-default-mode" class="select-input">
                  <option value="youtube" ${profileData.workoutMode === "youtube" ? "selected" : ""}>YouTube</option>
                  <option value="3d" ${profileData.workoutMode === "3d" ? "selected" : ""}>3D Guided</option>
                  <option value="favorites" ${profileData.workoutMode === "favorites" ? "selected" : ""}>Favorites</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="pref-day-focus">Focus for ${esc(activeDay)}</label>
                <select id="pref-day-focus" class="select-input">
                  ${D.FOCUS_CHIPS.filter((c) => c.id !== "auto").map((c) => `
                    <option value="${c.id}" ${((profileData.customWeeklyPlan[activeDay] || {}).focus || "full") === c.id ? "selected" : ""}>${esc(c.label)}</option>
                  `).join("")}
                </select>
              </div>
            </div>

            <label class="repeat-week-toggle">
              <input type="checkbox" id="pref-repeat-week-toggle" ${profileData.repeatWeeklyPlan ? "checked" : ""}>
              <span>Repeat Weekly Schedule Automatically</span>
            </label>

            <form id="pref-music-playlist-form" class="field-group">
              <label class="field-label" for="pref-music-playlist-input">My YouTube Music Playlist URL (optional · saved per profile)</label>
              <div class="smart-search-row">
                <input type="url" class="text-input" id="pref-music-playlist-input" value="${esc(profileData.musicPlaylistUrl || "")}" placeholder="https://music.youtube.com/playlist?list=...">
                <button type="submit" class="btn-secondary" style="white-space:nowrap;">Save Playlist</button>
              </div>
            </form>

            <form id="pref-paste-yt-form" class="smart-search-row">
              <input type="url" class="text-input" id="pref-yt-url-input" placeholder="Paste any YouTube workout link to play..." aria-label="Paste YouTube workout link">
              <button type="submit" class="btn-secondary" style="white-space:nowrap;">▶ Load Link</button>
            </form>
            ${ui.ytImportStatus ? `<div class="card-sub" style="margin:0;">${esc(ui.ytImportStatus)}</div>` : ""}
          </div>
        ` : ""}
      </div>
    `;

    root.innerHTML = `
      ${modeSwitchHTML}
      ${activePlayerHTML}
      ${weekStripHTML}
      ${renderBrowseSectionHTML(mode)}
      ${prefsDrawerHTML}
    `;

    if (ui.playerActive) {
      ensureYouTubeIframeAPI();
      attachYouTubePlayers();
    }
    document.body.classList.toggle("has-fill-screen", Boolean(ui.fillScreen && (ui.playerActive || ui.guidedActive)));
    syncWakeLockButtons();
  }

  // ---------- Single Tools Hub (All Secondary Modules) ----------
  function renderToolsView() {
    const el = document.getElementById("view-tools");
    if (!el) return;

    const tabs = [
      { id: "recovery",  label: "Recovery & Body" },
      { id: "log",       label: "Log & Progress" },
      { id: "nutrition", label: "Nutrition & Body" },
      { id: "devices",   label: "Devices & Health" },
      { id: "settings",  label: "Settings" }
    ];

    const tabBarHTML = `
      <div class="tools-tab-bar" role="tablist" aria-label="Tools categories">
        ${tabs.map((t) => `
          <button type="button" role="tab" class="pill-btn${ui.toolsTab === t.id ? " active" : ""}" data-tools-tab="${t.id}" aria-selected="${ui.toolsTab === t.id ? "true" : "false"}">${t.label}</button>
        `).join("")}
      </div>
    `;

    if (ui.toolsTab === "recovery") {
      ui.recoveryTab = "map";
      el.innerHTML = `
        ${tabBarHTML}
        <div class="tools-stack">
          <article class="card" id="card-readiness"></article>
          <div id="view-recovery"></div>
        </div>
      `;
      renderReadinessCard();
      renderRecoveryView();
    } else if (ui.toolsTab === "log") {
      el.innerHTML = `
        ${tabBarHTML}
        <div class="tools-stack">
          <div id="view-log"></div>
          <article class="card" id="card-consistency"></article>
        </div>
      `;
      renderLogView();
      renderConsistencyCard();
    } else if (ui.toolsTab === "nutrition") {
      el.innerHTML = `
        ${tabBarHTML}
        <div class="tools-stack">
          <div class="two-col-grid">
            <article class="card" id="card-macros"></article>
            <article class="card" id="card-checklist"></article>
          </div>
          <div id="view-plan"></div>
        </div>
      `;
      renderMacrosCard();
      renderChecklistCard();
      renderPlanView();
    } else if (ui.toolsTab === "devices") {
      ui.recoveryTab = "devices";
      el.innerHTML = `
        ${tabBarHTML}
        <div class="tools-stack">
          <div id="view-recovery"></div>
        </div>
      `;
      renderRecoveryView();
    } else {
      el.innerHTML = `
        ${tabBarHTML}
        <div class="tools-stack">
          <div id="view-settings"></div>
        </div>
      `;
      renderSettingsView();
    }
  }

  // ---------- Master Render ----------
  function renderAll() {
    if (!profileMeta || !profileData) return;
    applyTheme(profileData.theme, profileData.seasonOverride, profileData.lowPowerGlass);
    renderChrome();
    checkIOSSafariTip();

    if (ui.view === "tools") {
      renderToolsView();
    } else {
      ui.view = "home";
      renderOptionAHome();
    }

    mount3DViewerIfPresent();
  }

  // ---------- Onboarding Modal ----------
  function openOnboardingModal(mode) {
    ui.onboardingMode = mode;
    ui.obDraft = { mode: "adult", coachPref: "mix", theme: profileData ? profileData.theme : "glass" };
    document.getElementById("ob-name-input").value = "";
    document.getElementById("ob-cancel-btn").hidden = mode === "first";
    document.getElementById("onboarding-heading").textContent = mode === "first" ? "Welcome to Athlete OS" : "Add Local Profile";
    document.getElementById("ob-submit-btn").textContent = mode === "first" ? "Start Training" : "Create Profile";
    syncOnboardingUI();
    applyTheme(ui.obDraft.theme, "auto", false);
    document.getElementById("onboarding-modal").hidden = false;
  }

  function closeOnboardingModal() {
    document.getElementById("onboarding-modal").hidden = true;
    if (profileData) applyTheme(profileData.theme, profileData.seasonOverride, profileData.lowPowerGlass);
  }

  function syncOnboardingUI() {
    document.querySelectorAll("[data-ob-mode]").forEach((b) => b.classList.toggle("active", b.dataset.obMode === ui.obDraft.mode));
    document.querySelectorAll("[data-ob-coach]").forEach((b) => b.classList.toggle("active", b.dataset.obCoach === ui.obDraft.coachPref));
    document.querySelectorAll("[data-ob-theme]").forEach((b) => b.classList.toggle("active", b.dataset.obTheme === ui.obDraft.theme));
  }

  // ---------- Live Bluetooth UI Callback ----------
  DEV.bt.onUpdate = (snap) => {
    if (ui.view === "recovery" && ui.recoveryTab === "devices") {
      const bpmEl = document.getElementById("live-hr-bpm");
      const zoneEl = document.getElementById("live-hr-zone");
      const sparkEl = document.getElementById("live-hr-sparkline");
      const statusEl = document.getElementById("live-hr-status");
      if (bpmEl) bpmEl.textContent = snap.currentBpm || "--";
      if (zoneEl) { zoneEl.textContent = snap.zone.label; zoneEl.className = `badge ${snap.zone.cls}`; }
      if (sparkEl) sparkEl.innerHTML = DEV.renderHeartRateSparklineSVG(snap.samples);
      if (statusEl) statusEl.textContent = snap.statusText;
      if ((snap.connected && !document.querySelector("[data-bt-disconnect]")) || (!snap.connected && document.querySelector("[data-bt-disconnect]"))) {
        renderRecoveryView();
      }
    } else if (ui.view === "home" && ui.playerActive) {
      renderTodayWorkoutCard();
    }
  };

  // ---------- Event Delegation ----------
  function bindEvents() {
    document.addEventListener("click", (e) => {
      const target = e.target;

      // Heart / Favorite toggle FIRST so tapping ♡ on a browse card never opens preview
      const earlyFavBtn = target.closest("[data-toggle-fav]");
      if (earlyFavBtn && profileData) {
        const wId = earlyFavBtn.dataset.toggleFav;
        const exists = profileData.favorites.includes(wId);
        mutateWithUndo(exists ? "Removed from favorites" : "Saved to favorites", () => {
          if (exists) profileData.favorites = profileData.favorites.filter((id) => id !== wId);
          else profileData.favorites.unshift(wId);
        });
        if (ui.previewWorkoutId === wId) {
          const modalFav = document.querySelector("#preview-modal [data-toggle-fav]");
          if (modalFav) {
            const nowFav = profileData.favorites.includes(wId);
            modalFav.classList.toggle("active", nowFav);
            modalFav.textContent = nowFav ? "♥" : "♡";
            modalFav.setAttribute("aria-label", nowFav ? "Remove from Favorites" : "Save to Favorites");
          }
        }
        return;
      }

      // Fill Screen Toggle (keeps YouTube iframe alive & preserves Screen Wake Lock on iPad/iPhone)
      if (target.closest("[data-toggle-fill-screen]")) {
        setFillScreen(!ui.fillScreen);
        return;
      }

      // Music Mode live toggle (Preview Modal or Active Workout Player — preserves exact timestamp!)
      const musicBtn = target.closest("[data-toggle-music-mode]");
      if (musicBtn && profileData) {
        const ctx = musicBtn.dataset.toggleMusicMode;
        const isPreview = ctx === "preview";
        const currentSec = getLiveYouTubeTimestamp(isPreview);
        profileData.musicMode = !profileData.musicMode;
        persistProfile();
        if (isPreview && ui.previewWorkoutId) {
          openPreviewModal(ui.previewWorkoutId, currentSec);
        } else {
          ui.ytStartOffset = currentSec;
          renderOptionAHome();
          mount3DViewerIfPresent();
        }
        return;
      }

      // Preview Modal open, close, assign to day, and "Select as Workout"
      if (target.closest("[data-close-preview]") || target.id === "preview-modal") {
        closePreviewModal();
        return;
      }
      const assignDayBtn = target.closest("[data-assign-preview-day]");
      if (assignDayBtn && profileData) {
        const itemId = assignDayBtn.dataset.assignPreviewDay;
        const sel = document.getElementById("preview-assign-day-select");
        const dayKey = (sel && D.WEEK_DAYS.includes(sel.value)) ? sel.value : getActiveDayKey();
        const is3D = is3DSessionId(itemId);
        const obj = is3D ? D.get3DSessionById(itemId) : D.getWorkoutById(itemId, profileData.customVideos);
        if (obj) {
          mutateWithUndo(`Assigned "${obj.title}" to ${dayKey}`, () => {
            if (!profileData.customWeeklyPlan[dayKey]) profileData.customWeeklyPlan[dayKey] = { focus: "full", items: [] };
            profileData.customWeeklyPlan[dayKey].items = [{
              type: is3D ? "3d" : "youtube",
              refId: obj.id,
              title: obj.title,
              subtitle: `${obj.minutes} min · ${obj.creator}`,
              minutes: obj.minutes
            }];
            ui.selectedDay = dayKey;
            ui.dayPanelOpen = true;
          });
        }
        return;
      }
      const selectPreviewBtn = target.closest("[data-select-preview-workout], [data-select-preview-3d]");
      if (selectPreviewBtn && profileData) {
        const itemId = selectPreviewBtn.dataset.selectPreviewWorkout || selectPreviewBtn.dataset.selectPreview3d;
        startWorkoutItem(itemId);
        return;
      }
      const previewCard = target.closest("[data-preview-workout]");
      if (previewCard && profileData) {
        openPreviewModal(previewCard.dataset.previewWorkout);
        return;
      }

      // Strict Duration & Type Filter Chips (YouTube, 3D Guided & Favorites)
      const durChip = target.closest("[data-browse-dur]");
      if (durChip) {
        const scope = durChip.dataset.filterScope;
        const val = durChip.dataset.browseDur === "all" ? "all" : Number(durChip.dataset.browseDur);
        if (scope === "favorites") ui.favDuration = val;
        else if (scope === "3d") ui.browse3dDuration = val;
        else ui.browseDuration = val;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      const typeChip = target.closest("[data-browse-type]");
      if (typeChip) {
        const scope = typeChip.dataset.filterScope;
        const val = typeChip.dataset.browseType || "all";
        if (scope === "favorites") ui.favType = val;
        else if (scope === "3d") ui.browse3dType = val;
        else ui.browseType = val;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      const clearFiltersBtn = target.closest("[data-clear-browse-filters]");
      if (clearFiltersBtn) {
        const scope = clearFiltersBtn.dataset.clearBrowseFilters;
        if (scope === "favorites") { ui.favDuration = "all"; ui.favType = "all"; }
        else if (scope === "3d") { ui.browse3dDuration = "all"; ui.browse3dType = "all"; }
        else { ui.browseDuration = "all"; ui.browseType = "all"; }
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-toggle-add-custom]")) {
        ui.addCustomOpen = !ui.addCustomOpen;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-find-more-open-drawer]")) {
        if (!ui.addCustomOpen) {
          ui.addCustomOpen = true;
          renderOptionAHome();
          mount3DViewerIfPresent();
        }
        return;
      }
      if (target.closest("[data-fetch-yt-api]")) {
        void fetchYouTubeApiVideos();
        return;
      }
      if (target.closest("[data-clear-yt-api-results]")) {
        ui.ytApiResults = [];
        ui.ytApiError = "";
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      const addApiResBtn = target.closest("[data-add-yt-api-result]");
      if (addApiResBtn && profileData) {
        const idx = Number(addApiResBtn.dataset.addYtApiResult);
        const item = ui.ytApiResults[idx];
        if (!item) return;
        const durVal = ui.browseDuration !== "all" ? Number(ui.browseDuration) : 20;
        const typeVal = ui.browseType !== "all" ? ui.browseType : "strength";
        const typeMeta = D.getWorkoutTypeMeta(typeVal);
        const customId = `custom-${item.ytId}`;
        const existing = D.getAllWorkouts(profileData.customVideos).find((w) => w.ytId === item.ytId);
        const targetId = existing ? existing.id : customId;
        if (!existing) {
          mutateWithUndo(`Added "${item.title}"`, () => {
            profileData.customVideos.unshift({
              id: customId,
              audience: "all",
              ytId: item.ytId,
              title: item.title,
              creator: item.creator || "YouTube",
              channelId: null,
              trustedTop10: Boolean(D.matchTrustedChannel(item.creator, "")),
              category: typeVal,
              workoutType: typeVal,
              coach: "mix",
              minutes: durVal,
              intensity: "Moderate",
              rpe: 7,
              muscles: ["quads", "glutes", "core", "chest"],
              tags: [typeMeta.label, `${durVal} Min`],
              cues: item.description ? item.description.slice(0, 120) : "Added via YouTube Search",
              exercises: ["Warm-up prep", "Main guided workout session", "Cool-down stretch"],
              breakdown: { warmup: "2–3 min warm-up", main: item.description ? item.description.slice(0, 140) : "Guided YouTube session", cooldown: "2 min cool-down" }
            });
          });
        }
        openPreviewModal(targetId);
        return;
      }
      if (target.closest("[data-clear-yt-api-key]") && profileData) {
        profileData.ytApiKey = "";
        ui.ytApiResults = [];
        ui.ytApiError = "";
        persistProfile();
        renderSettingsView();
        showNotice("Removed local YouTube API key.");
        return;
      }

      // Manual Keep Screen Awake Toggle
      if (target.closest("[data-toggle-wake-lock]")) {
        ui.manualWakeLock = !ui.manualWakeLock;
        syncWakeLockButtons();
        syncWakeLock(true);
        return;
      }

      // Guide Modal
      const guideTrigger = target.closest("[data-open-guide], #header-guide-btn, #sidebar-guide-btn");
      if (guideTrigger) { openGuideModal(guideTrigger.dataset.openGuide || null); return; }
      if (target.closest("#guide-close-btn") || target.closest("#guide-done-btn") || target.id === "guide-modal") { closeGuideModal(); return; }
      if (target.closest("#guide-go-devices-btn") || target.closest("[data-go-devices]")) {
        closeGuideModal();
        setFillScreen(false);
        ui.view = "tools";
        ui.toolsTab = "devices";
        ui.recoveryTab = "devices";
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Tools Hub Category Switcher
      const toolsTabBtn = target.closest("[data-tools-tab]");
      if (toolsTabBtn) {
        setFillScreen(false);
        ui.view = "tools";
        ui.toolsTab = toolsTabBtn.dataset.toolsTab;
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Top 3-Way Tab Switch: YouTube | 3D Guided | Favorites
      const homeModeBtn = target.closest("[data-home-mode]");
      if (homeModeBtn && profileData) {
        const nextMode = homeModeBtn.dataset.homeMode;
        if (["youtube", "3d", "favorites"].includes(nextMode)) {
          profileData.workoutMode = nextMode;
          if (nextMode !== "favorites") ui.lastBrowseMode = nextMode;
          ui.view = "home";
          persistProfile();
          renderAll();
        }
        return;
      }

      // Upgraded 7-Day Schedule Strip Actions
      const pickDayBtn = target.closest("[data-pick-day]");
      if (pickDayBtn && profileData) {
        const picked = pickDayBtn.dataset.pickDay;
        if (picked === getActiveDayKey() && ui.dayPanelOpen) {
          ui.dayPanelOpen = false;
        } else {
          ui.selectedDay = picked;
          ui.dayPanelOpen = true;
        }
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-toggle-day-panel]")) {
        ui.dayPanelOpen = !ui.dayPanelOpen;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-close-day-panel]")) {
        ui.dayPanelOpen = false;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      const startDayItemBtn = target.closest("[data-start-day-item]");
      if (startDayItemBtn && profileData) {
        startWorkoutItem(startDayItemBtn.dataset.startDayItem);
        return;
      }
      const swapDayBtn = target.closest("[data-swap-day]");
      if (swapDayBtn && profileData) {
        const dayKey = swapDayBtn.dataset.swapDay;
        if (!profileData.customWeeklyPlan[dayKey]) profileData.customWeeklyPlan[dayKey] = { focus: "full", items: [], swapOffset: 0 };
        profileData.customWeeklyPlan[dayKey].items = [];
        profileData.customWeeklyPlan[dayKey].swapOffset = (Number(profileData.customWeeklyPlan[dayKey].swapOffset) || 0) + 1;
        ui.selectedDay = dayKey;
        persistProfile();
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      const clearDayPinsBtn = target.closest("[data-clear-day-pins]");
      if (clearDayPinsBtn && profileData) {
        const dayKey = clearDayPinsBtn.dataset.clearDayPins;
        mutateWithUndo(`Reset ${dayKey} to auto-schedule`, () => {
          if (profileData.customWeeklyPlan[dayKey]) {
            profileData.customWeeklyPlan[dayKey].items = [];
            profileData.customWeeklyPlan[dayKey].swapOffset = 0;
          }
        });
        return;
      }
      if (target.closest("[data-toggle-prefs]")) {
        ui.prefsOpen = !ui.prefsOpen;
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }

      // Active 3D Guided Stop & Complete
      if (target.closest("[data-stop-guided]")) {
        setFillScreen(false);
        ui.guidedActive = false;
        destroy3DViewer();
        stopTimer();
        renderOptionAHome();
        return;
      }
      const completeGuidedBtn = target.closest("[data-complete-guided]");
      if (completeGuidedBtn && profileData) {
        const s = D.get3DSessionById(ui.active3DSessionId);
        const estMin = Number(completeGuidedBtn.dataset.completeGuided) || s.minutes || 15;
        const loggedMin = ui.timerSeconds >= 60 ? Math.round(ui.timerSeconds / 60) : estMin;
        setFillScreen(false);
        ui.guidedActive = false;
        destroy3DViewer();
        stopTimer();
        ui.timerSeconds = 0;
        logSessionRecord({
          title: s.title,
          category: profileMeta.mode === "youth" ? "youth" : (s.category || "strength"),
          minutes: loggedMin,
          rpe: s.rpe || 7,
          muscles: s.muscles || ["quads", "glutes", "core", "chest"],
          notes: "3D Guided"
        }, `Logged "${s.title}"`);
        return;
      }
      const completeHomeYt = target.closest("[data-complete-home-yt]");
      if (completeHomeYt && profileData) {
        const w = D.getWorkoutById(completeHomeYt.dataset.completeHomeYt, profileData.customVideos);
        const loggedMin = ui.timerSeconds >= 60 ? Math.round(ui.timerSeconds / 60) : w.minutes;
        setFillScreen(false);
        ui.playerActive = false;
        destroyYouTubePlayerHandles();
        stopTimer();
        ui.timerSeconds = 0;
        logSessionRecord({
          title: w.title,
          workoutId: w.id,
          category: w.category,
          minutes: loggedMin,
          rpe: w.rpe,
          muscles: w.muscles,
          notes: w.creator
        }, `Logged "${w.title}"`);
        return;
      }

      // 1-Tap Open Saved Favorites
      if (target.closest("[data-open-favorites]")) {
        setFillScreen(false);
        ui.view = "home";
        if (profileData) {
          profileData.workoutMode = "favorites";
          persistProfile();
        }
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Segmented Tabs (Recovery & Log)
      const recTab = target.closest("[data-rec-tab]");
      if (recTab) { ui.recoveryTab = recTab.dataset.recTab; renderRecoveryView(); return; }
      const logTab = target.closest("[data-log-tab]");
      if (logTab) { ui.logTab = logTab.dataset.logTab; renderLogView(); return; }
      const effBtn = target.closest("[data-log-effort]");
      if (effBtn) { ui.logEffort = Number(effBtn.dataset.logEffort) || 7; renderLogView(); return; }

      // Navigation tabs
      const navBtn = target.closest("[data-view], [data-nav-go]");
      if (navBtn) {
        const rawView = navBtn.dataset.view || navBtn.dataset.navGo;
        setFillScreen(false);
        if (rawView === "home") {
          ui.view = "home";
          if (profileData && profileData.workoutMode === "favorites") {
            profileData.workoutMode = ui.lastBrowseMode || (profileMeta.mode === "youth" ? "3d" : "youtube");
            persistProfile();
          }
        } else if (rawView === "favorites") {
          ui.view = "home";
          if (profileData) {
            profileData.workoutMode = "favorites";
            persistProfile();
          }
        } else if (rawView === "tools") {
          ui.view = "tools";
        } else if (["recovery", "log", "settings"].includes(rawView)) {
          ui.view = "tools";
          ui.toolsTab = rawView;
        } else if (rawView === "plan") {
          ui.view = "tools";
          ui.toolsTab = "nutrition";
        } else if (rawView === "workouts") {
          ui.view = "home";
          if (profileData) {
            profileData.workoutMode = "youtube";
            persistProfile();
          }
        }
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (target.closest("#sidebar-profile-btn") || target.closest("#mobile-settings-btn")) {
        ui.view = "tools";
        ui.toolsTab = "settings";
        renderAll();
        return;
      }

      // Header Theme Quick-Toggle
      const headerThemeBtn = target.closest("[data-theme-pick]");
      if (headerThemeBtn && profileData) {
        profileData.theme = headerThemeBtn.dataset.themePick;
        persistProfile();
        applyTheme(profileData.theme, profileData.seasonOverride, profileData.lowPowerGlass);
        if (ui.viewer3D) ui.viewer3D.refreshTheme();
        renderChrome();
        if (ui.view === "tools" && ui.toolsTab === "settings") renderSettingsView();
        return;
      }

      // iOS Safari Tip Dismiss
      if (target.closest("#ios-pwa-tip-dismiss")) {
        meta.iosTipDismissed = true;
        S.saveMeta(meta);
        document.getElementById("ios-pwa-tip").hidden = true;
        return;
      }

      // 1-Tap Undo
      if (target.closest("#undo-action-btn")) {
        if (S.performUndo()) {
          refreshStore();
          document.getElementById("undo-toast").hidden = true;
          renderAll();
        }
        return;
      }

      // Onboarding modal
      const obMode = target.closest("[data-ob-mode]");
      if (obMode) { ui.obDraft.mode = obMode.dataset.obMode; syncOnboardingUI(); return; }
      const obCoach = target.closest("[data-ob-coach]");
      if (obCoach) { ui.obDraft.coachPref = obCoach.dataset.obCoach; syncOnboardingUI(); return; }
      const obTheme = target.closest("[data-ob-theme]");
      if (obTheme) { ui.obDraft.theme = obTheme.dataset.obTheme; syncOnboardingUI(); applyTheme(ui.obDraft.theme, "auto", false); return; }
      if (target.closest("#ob-cancel-btn")) { closeOnboardingModal(); return; }
      if (target.closest("#ob-submit-btn")) {
        S.createProfile({
          mode: ui.obDraft.mode,
          displayName: document.getElementById("ob-name-input").value,
          coachPref: ui.obDraft.coachPref,
          theme: ui.obDraft.theme
        });
        refreshStore();
        setFillScreen(false);
        ui.playerActive = false;
        ui.guidedActive = false;
        ui.activeWorkoutId = null;
        ui.active3DSessionId = null;
        ui.dayPanelOpen = false;
        ui.ytStartOffset = 0;
        ui.browseDuration = "all";
        ui.browseType = "all";
        ui.browse3dDuration = "all";
        ui.browse3dType = "all";
        ui.favDuration = "all";
        ui.favType = "all";
        ui.ytApiResults = [];
        ui.ytApiError = "";
        ui.youthTab = "3d";
        ui.viewerSex = null;
        destroyYouTubePlayerHandles();
        closePreviewModal();
        resetViewerTransientState();
        ui.view = "home";
        stopTimer();
        closeOnboardingModal();
        renderAll();
        return;
      }

      if (!profileData) return;

      // Workouts Filter Drawer Toggle
      if (target.closest("[data-toggle-workout-filters]")) {
        ui.workoutFiltersOpen = !ui.workoutFiltersOpen;
        renderWorkoutsView();
        mount3DViewerIfPresent();
        return;
      }

      // Body Stats Unit Toggle, Protein Suggest & History Delete
      const unitBtn = target.closest("[data-body-unit]");
      if (unitBtn) { profileData.bodyStats.unitSystem = unitBtn.dataset.bodyUnit === "metric" ? "metric" : "us"; persistProfile(); renderAll(); return; }
      const applyProtBtn = target.closest("[data-apply-protein-suggest]");
      if (applyProtBtn) {
        const g = Number(applyProtBtn.dataset.applyProteinSuggest);
        if (g > 0) mutateWithUndo(`Protein goal set to ${g}g`, () => { profileData.macros.targets.protein = g; });
        return;
      }
      const delWeightBtn = target.closest("[data-del-weight]");
      if (delWeightBtn) {
        mutateWithUndo("Removed weight entry", () => {
          profileData.bodyStats.history = profileData.bodyStats.history.filter((h) => h.id !== delWeightBtn.dataset.delWeight);
        });
        return;
      }

      // Devices & Bluetooth
      if (target.closest("[data-toggle-device-perm]")) {
        const nextAllowed = !profileData.devices.permissionGranted;
        if (!nextAllowed) DEV.disconnectBluetoothHR();
        mutateWithUndo(nextAllowed ? "Device & Health access allowed" : "Device & Health access turned off", () => {
          profileData.devices.permissionGranted = nextAllowed;
          profileData.devices.permissionGrantedAt = nextAllowed ? new Date().toISOString() : null;
        });
        return;
      }
      if (target.closest("[data-bt-connect]")) {
        if (!profileData.devices.permissionGranted) return;
        DEV.connectBluetoothHR().then((snap) => {
          profileData.devices.lastBluetoothName = snap.deviceName;
          profileData.devices.lastBluetoothAt = new Date().toISOString();
          persistProfile();
          renderRecoveryView();
          showUndo(`Connected to ${snap.deviceName}`);
        }).catch(() => renderRecoveryView());
        return;
      }
      if (target.closest("[data-bt-disconnect]")) { DEV.disconnectBluetoothHR(); renderRecoveryView(); return; }

      // Today's Workout Player
      if (target.closest("[data-start-session]")) {
        ui.playerActive = true;
        ui.timerSeconds = 0;
        if (DEV.bt.connected) DEV.resetBluetoothSessionStats();
        startTimer();
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-stop-player]")) {
        setFillScreen(false);
        ui.playerActive = false;
        ui.ytStartOffset = 0;
        destroyYouTubePlayerHandles();
        stopTimer();
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.closest("[data-timer-toggle]")) {
        if (ui.timerRunning) stopTimer();
        else startTimer();
        document.querySelectorAll("[data-timer-toggle]").forEach((btn) => {
          btn.textContent = ui.timerRunning ? "Pause" : "Resume";
        });
        syncWakeLockButtons();
        return;
      }
      if (target.closest("[data-complete-active-workout]")) {
        const w = D.getWorkoutById(profileData.selectedWorkoutId, profileData.customVideos);
        const loggedMin = ui.timerSeconds >= 60 ? Math.round(ui.timerSeconds / 60) : w.minutes;
        ui.playerActive = false;
        stopTimer();
        ui.timerSeconds = 0;
        logSessionRecord({ title: w.title, workoutId: w.id, category: w.category, minutes: loggedMin, rpe: w.rpe, muscles: w.muscles, notes: w.creator }, `Logged "${w.title}"`);
        return;
      }
      const youthTabBtn = target.closest("[data-youth-tab]");
      if (youthTabBtn) {
        ui.youthTab = youthTabBtn.dataset.youthTab;
        if (ui.youthTab !== "video") { ui.playerActive = false; stopTimer(); }
        renderTodayWorkoutCard();
        mount3DViewerIfPresent();
        return;
      }

      // 3D Controls & Split Mixer
      const camBtn = target.closest("[data-cam]");
      if (camBtn && ui.viewer3D) { ui.viewer3D.setCamera(camBtn.dataset.cam); return; }
      const zoomBtn = target.closest("[data-3d-zoom]");
      if (zoomBtn && ui.viewer3D) { ui.viewer3D.zoomBy(zoomBtn.dataset["3dZoom"]); return; }
      if (target.closest("[data-3d-reset]") && ui.viewer3D) { ui.viewer3D.resetView(); return; }
      const sexBtn = target.closest("[data-3d-sex]");
      if (sexBtn) {
        const nextSex = sexBtn.dataset["3dSex"] === "female" ? "female" : "male";
        ui.viewerSex = nextSex;
        if (ui.viewer3D) ui.viewer3D.setSex(nextSex);
        sync3DPanelUI();
        return;
      }
      const compareBtn = target.closest("[data-3d-compare]");
      if (compareBtn) {
        ui.viewerCompare = compareBtn.dataset["3dCompare"] === "mistake" ? "mistake" : "good";
        if (ui.viewer3D) ui.viewer3D.setFormCompare(ui.viewerCompare, ui.viewerMistakeIdx);
        sync3DPanelUI();
        return;
      }
      const mistakeBtn = target.closest("[data-3d-mistake-idx]");
      if (mistakeBtn) {
        ui.viewerMistakeIdx = Number(mistakeBtn.dataset["3dMistakeIdx"]) || 0;
        ui.viewerCompare = "mistake";
        if (ui.viewer3D) ui.viewer3D.setFormCompare("mistake", ui.viewerMistakeIdx);
        sync3DPanelUI();
        return;
      }
      const muscleBtn = target.closest("[data-3d-muscle]");
      if (muscleBtn) {
        const idx = Number(muscleBtn.dataset["3dMuscle"]) || 0;
        ui.viewerMuscleIdx = ui.viewerMuscleIdx === idx ? 0 : idx;
        if (ui.viewer3D) ui.viewer3D.selectMuscle(ui.viewerMuscleIdx);
        sync3DPanelUI();
        return;
      }
      const speedBtn = target.closest("[data-3d-speed]");
      if (speedBtn) {
        const sp = Number(speedBtn.dataset["3dSpeed"]) || 0.75;
        ui.viewerSpeed = sp;
        if (ui.viewer3D) ui.viewer3D.setSpeed(sp);
        sync3DPanelUI();
        return;
      }
      const toggle3D = target.closest("[data-3d-toggle]");
      if (toggle3D && ui.viewer3D) {
        if (toggle3D.dataset["3dToggle"] === "play") {
          ui.viewerPlaying = ui.viewer3D.togglePlay();
          sync3DPanelUI();
        }
        return;
      }
      const exBtn = target.closest("[data-select-ex]");
      if (exBtn) {
        const nextExId = exBtn.dataset.selectEx;
        profileData.splitMixer.activeExerciseId = nextExId;
        resetViewerTransientState();
        persistProfile();
        const scopeEl = get3DScopeEl();
        if (ui.viewer3D && scopeEl.querySelector(".biomech-panel")) {
          ui.viewer3D.setExercise(nextExId);
          sync3DPanelUI();
          scopeEl.querySelectorAll(".pill-btn[data-select-ex]").forEach((pill) => {
            pill.classList.toggle("active", pill.dataset.selectEx === nextExId);
          });
          document.querySelectorAll(".split-block").forEach((row) => {
            const btn = row.querySelector("[data-select-ex]");
            const active = Boolean(btn && btn.dataset.selectEx === nextExId);
            row.classList.toggle("active", active);
            const badge = row.querySelector(".badge");
            if (badge) {
              badge.classList.toggle("accent", active);
              badge.textContent = active ? "3D" : "View";
            }
          });
        } else {
          renderAll();
        }
        return;
      }
      const splitModeBtn = target.closest("[data-split-mode]");
      if (splitModeBtn) {
        profileData.splitMixer.mode = splitModeBtn.dataset.splitMode;
        const nextQ = D.buildSplitQueue(profileData.splitMixer.mode, profileData.splitMixer.swapOrder);
        if (nextQ.length && !nextQ.some((x) => x.id === profileData.splitMixer.activeExerciseId)) {
          profileData.splitMixer.activeExerciseId = nextQ[0].id;
          resetViewerTransientState();
        }
        persistProfile();
        renderAll();
        return;
      }
      if (target.closest("[data-split-swap]")) {
        profileData.splitMixer.swapOrder = !profileData.splitMixer.swapOrder;
        const nextQ = D.buildSplitQueue(profileData.splitMixer.mode, profileData.splitMixer.swapOrder);
        if (nextQ.length) {
          profileData.splitMixer.activeExerciseId = nextQ[0].id;
          resetViewerTransientState();
        }
        persistProfile();
        renderAll();
        return;
      }
      const splitCheckBtn = target.closest("[data-split-check]");
      if (splitCheckBtn) {
        const set = new Set(profileData.splitMixer.completedIds || []);
        if (set.has(splitCheckBtn.dataset.splitCheck)) set.delete(splitCheckBtn.dataset.splitCheck);
        else set.add(splitCheckBtn.dataset.splitCheck);
        profileData.splitMixer.completedIds = Array.from(set);
        persistProfile();
        renderAll();
        return;
      }
      if (target.closest("[data-log-split]")) {
        const sm = profileData.splitMixer;
        const queue = D.buildSplitQueue(sm.mode, sm.swapOrder);
        const muscles = Array.from(new Set(queue.flatMap((x) => x.muscles)));
        const modeTitle = sm.mode === "split" ? `Split Mixer (${sm.swapOrder ? "Upper → Legs" : "Legs → Upper"})` : (sm.mode === "legs" ? "Split Mixer (Legs Only)" : sm.mode === "upper" ? "Split Mixer (Upper Only)" : "Split Mixer (Full Body Mix)");
        profileData.splitMixer.completedIds = [];
        logSessionRecord({ title: modeTitle, category: "youth", minutes: queue.length * 3, rpe: 7, muscles, notes: `${queue.length} drills` }, `Logged "${modeTitle}"`);
        return;
      }

      // Favorites & Workout Launch
      const favBtn = target.closest("[data-toggle-fav]");
      if (favBtn) {
        const wId = favBtn.dataset.toggleFav;
        const w = D.getWorkoutById(wId, profileData.customVideos);
        const exists = profileData.favorites.includes(wId);
        mutateWithUndo(exists ? "Removed from favorites" : "Saved to favorites", () => {
          if (exists) profileData.favorites = profileData.favorites.filter((id) => id !== wId);
          else profileData.favorites.unshift(wId);
        });
        return;
      }
      const launchBtn = target.closest("[data-launch-workout], [data-pick-workout]");
      if (launchBtn) {
        const id = launchBtn.dataset.launchWorkout || launchBtn.dataset.pickWorkout;
        startWorkoutItem(id);
        return;
      }
      const quickLogW = target.closest("[data-quick-log-workout]");
      if (quickLogW) {
        const w = D.getWorkoutById(quickLogW.dataset.quickLogWorkout, profileData.customVideos);
        logSessionRecord({ title: w.title, workoutId: w.id, category: w.category, minutes: w.minutes, rpe: w.rpe, muscles: w.muscles, notes: w.creator }, `Logged "${w.title}"`);
        return;
      }

      // Readiness Check-In
      const ciBtn = target.closest("[data-checkin-key]");
      if (ciBtn) {
        const today = S.todayKey();
        mutateWithUndo(`Updated ${ciBtn.dataset.checkinKey}`, () => {
          const prev = profileData.checkins[today] || { sleep: 3, energy: 3, soreness: 3 };
          profileData.checkins[today] = { ...prev, [ciBtn.dataset.checkinKey]: Number(ciBtn.dataset.checkinVal) };
        });
        return;
      }

      // Muscle Map
      const muscleEl = target.closest("[data-muscle], [data-muscle-pick]");
      if (muscleEl) {
        ui.selectedMuscle = muscleEl.dataset.muscle || muscleEl.dataset.musclePick;
        if (ui.view === "home") renderMuscleRecoveryCard();
        else if (ui.view === "recovery") renderRecoveryView();
        return;
      }

      // Checklist
      const checkBtn = target.closest("[data-check-item]");
      if (checkBtn) {
        const today = S.todayKey();
        const set = new Set(profileData.checklist.completedByDate[today] || []);
        if (set.has(checkBtn.dataset.checkItem)) set.delete(checkBtn.dataset.checkItem);
        else set.add(checkBtn.dataset.checkItem);
        profileData.checklist.completedByDate[today] = Array.from(set);
        persistProfile();
        renderChecklistCard();
        return;
      }
      const delHabBtn = target.closest("[data-del-habit]");
      if (delHabBtn) {
        mutateWithUndo("Removed habit", () => {
          profileData.checklist.items = profileData.checklist.items.filter((i) => i.id !== delHabBtn.dataset.delHabit);
        });
        return;
      }

      // Protein Quick Add
      const addPBtn = target.closest("[data-add-protein]");
      if (addPBtn) {
        const grams = Number(addPBtn.dataset.addProtein);
        const today = S.todayKey();
        mutateWithUndo(`Added +${grams}g protein`, () => {
          const curr = profileData.macros.logsByDate[today] || { protein: 0, carbs: 0, fat: 0 };
          curr.protein += grams;
          profileData.macros.logsByDate[today] = curr;
          if (curr.protein >= profileData.macros.targets.protein) {
            const done = new Set(profileData.checklist.completedByDate[today] || []);
            const protHab = profileData.checklist.items.find((i) => i.id === "hab_protein" || /protein/i.test(i.label));
            if (protHab) { done.add(protHab.id); profileData.checklist.completedByDate[today] = Array.from(done); }
          }
        });
        return;
      }
      if (target.closest("[data-toggle-custom-macro]")) { ui.customMacroOpen = !ui.customMacroOpen; renderMacrosCard(); return; }

      // Heatmap
      const heatDot = target.closest("[data-heat-date]");
      if (heatDot) { ui.selectedHeatDate = heatDot.dataset.heatDate; renderConsistencyCard(); return; }

      // Workout Filters
      const wfCat = target.closest("[data-wf-cat]");
      if (wfCat) { ui.workoutFilterCat = wfCat.dataset.wfCat; renderWorkoutsView(); mount3DViewerIfPresent(); return; }
      const wfCoach = target.closest("[data-wf-coach]");
      if (wfCoach) { ui.workoutFilterCoach = wfCoach.dataset.wfCoach; renderWorkoutsView(); mount3DViewerIfPresent(); return; }
      const wfChan = target.closest("[data-wf-channel]");
      if (wfChan) { ui.workoutFilterChannel = wfChan.dataset.wfChannel; renderWorkoutsView(); mount3DViewerIfPresent(); return; }

      // Log Deletes
      const delSess = target.closest("[data-del-session]");
      if (delSess) { mutateWithUndo("Deleted workout", () => { profileData.sessions = profileData.sessions.filter((s) => s.id !== delSess.dataset.delSession); }); return; }
      const delPr = target.closest("[data-del-pr]");
      if (delPr) { mutateWithUndo("Deleted lift", () => { profileData.prs = profileData.prs.filter((p) => p.id !== delPr.dataset.delPr); }); return; }

      // Settings: Theme, Season, Profiles, Backup
      const stTheme = target.closest("[data-settings-theme]");
      if (stTheme) { profileData.theme = stTheme.dataset.settingsTheme; persistProfile(); renderAll(); return; }
      const seasonBtn = target.closest("[data-season-pick]");
      if (seasonBtn) { profileData.seasonOverride = seasonBtn.dataset.seasonPick; persistProfile(); renderAll(); return; }
      if (target.closest("#btn-add-local-profile")) { openOnboardingModal("add"); return; }
      const switchProf = target.closest("[data-switch-profile]");
      if (switchProf) {
        DEV.disconnectBluetoothHR();
        setFillScreen(false);
        S.setActiveProfile(switchProf.dataset.switchProfile);
        refreshStore();
        ui.playerActive = false; ui.guidedActive = false; ui.activeWorkoutId = null; ui.active3DSessionId = null; ui.dayPanelOpen = false; ui.ytStartOffset = 0; ui.browseDuration = "all"; ui.browseType = "all"; ui.browse3dDuration = "all"; ui.browse3dType = "all"; ui.favDuration = "all"; ui.favType = "all"; ui.ytApiResults = []; ui.ytApiError = ""; ui.youthTab = "3d"; ui.viewerSex = null; destroyYouTubePlayerHandles(); closePreviewModal(); resetViewerTransientState(); stopTimer();
        renderAll();
        showUndo(`Switched to ${profileMeta.displayName}`);
        return;
      }
      const delProf = target.closest("[data-delete-profile]");
      if (delProf) {
        S.captureUndo("Deleted profile");
        if (S.deleteProfile(delProf.dataset.deleteProfile)) { refreshStore(); renderAll(); showUndo("Deleted profile"); }
        return;
      }
      if (target.closest("#btn-reset-profile")) {
        if (window.confirm(`Reset all data for "${profileMeta.displayName}"?`)) {
          S.captureUndo(`Reset ${profileMeta.displayName}`);
          S.resetCurrentProfile(profileMeta.id);
          refreshStore(); renderAll(); showUndo(`Reset ${profileMeta.displayName}`);
        }
        return;
      }
      if (target.closest("#btn-reset-device")) {
        if (window.confirm("Erase all profiles on this device and restart setup? Save a backup first if needed.")) {
          DEV.disconnectBluetoothHR(); stopTimer(); destroy3DViewer();
          S.resetAllDeviceProfiles(); refreshStore(); openOnboardingModal("first");
        }
        return;
      }
      if (target.closest("#btn-export-json") || target.closest("[data-export-json-any]")) { runJSONBackupExport(); return; }
      if (target.closest("#btn-export-csv")) {
        triggerDownload(`pulse-studio-sessions-${S.todayKey()}.csv`, S.exportSessionsCSV(profileData), "text/csv;charset=utf-8");
        showUndo("Exported CSV");
        return;
      }
    });

    // Form Submissions
    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!profileData) return;

      // Unified Smart Search / Paste YouTube Link Form
      if (form.id === "smart-workout-search-form") {
        e.preventDefault();
        const rawUrl = (document.getElementById("workout-search-input")?.value || "").trim();
        if (!DEV.extractYouTubeId(rawUrl) || ui.ytImportBusy) return;
        ui.ytImportBusy = true;
        ui.ytImportStatus = "Checking YouTube video...";
        renderWorkoutsView();
        DEV.lookupTrustedYouTubeVideo(rawUrl).then((video) => {
          ui.ytImportBusy = false;
          ui.workoutSearch = "";
          const dup = D.getAllWorkouts(profileData.customVideos).find((w) => w.ytId === video.ytId);
          const chosen = dup || video;
          mutateWithUndo(chosen.trustedTop10 ? `Added Top 10 video: ${chosen.title}` : `Saved video: ${chosen.title}`, () => {
            if (!dup) profileData.customVideos.unshift(video);
            profileData.selectedWorkoutId = chosen.id;
          });
          ui.ytImportStatus = "";
          ui.view = "home"; ui.youthTab = "video"; ui.playerActive = true; ui.timerSeconds = 0;
          startTimer();
          renderAll();
        }).catch((err) => {
          ui.ytImportBusy = false;
          ui.ytImportStatus = err.message || "Could not load link.";
          renderWorkoutsView();
        });
        return;
      }

      // Save Body Stats
      if (form.id === "body-stats-form") {
        e.preventDefault();
        const isMetric = profileData.bodyStats.unitSystem === "metric";
        let heightCm = profileData.bodyStats.heightCm;
        let weightKg = profileData.bodyStats.weightKg;
        if (isMetric) {
          const cmRaw = parseFloat(document.getElementById("bs-cm")?.value);
          if (!isNaN(cmRaw) && cmRaw > 0) heightCm = Math.round(cmRaw * 10) / 10;
          const kgRaw = parseFloat(document.getElementById("bs-weight")?.value);
          if (!isNaN(kgRaw) && kgRaw > 0) weightKg = Math.round(kgRaw * 10) / 10;
        } else {
          const ftRaw = parseFloat(document.getElementById("bs-ft")?.value);
          const inRaw = parseFloat(document.getElementById("bs-in")?.value);
          if (!isNaN(ftRaw) && ftRaw > 0) heightCm = S.ftInToCm(ftRaw, isNaN(inRaw) ? 0 : inRaw);
          const lbRaw = parseFloat(document.getElementById("bs-weight")?.value);
          if (!isNaN(lbRaw) && lbRaw > 0) weightKg = S.lbToKg(lbRaw);
        }
        if (!heightCm && !weightKg) return;
        mutateWithUndo("Saved height & weight", () => {
          profileData.bodyStats.heightCm = heightCm;
          profileData.bodyStats.weightKg = weightKg;
          profileData.bodyStats.updatedAt = new Date().toISOString();
          if (weightKg) {
            profileData.bodyStats.history.unshift({ id: S.uid("wt"), date: S.todayKey(), weightKg, note: "" });
            profileData.bodyStats.history = profileData.bodyStats.history.slice(0, 60);
          }
        });
        return;
      }

      // Quick Apple Watch Check-In
      if (form.id === "apple-watch-quick-form") {
        e.preventDefault();
        if (!profileData.devices.permissionGranted) return;
        const type = document.getElementById("aw-type")?.value || "Apple Watch Workout";
        const mins = Math.max(5, Math.min(240, Number(document.getElementById("aw-mins")?.value) || 30));
        const hr = parseInt(document.getElementById("aw-hr")?.value, 10) || null;
        const steps = parseInt(document.getElementById("aw-steps")?.value, 10) || null;
        const today = S.todayKey();
        const isRun = /Run|Walk|Cycling/i.test(type);
        const isYoga = /Yoga/i.test(type);

        mutateWithUndo(`Saved ${type}`, () => {
          profileData.devices.lastAppleHealthImportAt = new Date().toISOString();
          if (hr) profileData.devices.appleHealthSummary.lastAvgHr = hr;
          if (steps) {
            profileData.devices.appleHealthSummary.latestSteps = steps;
            profileData.devices.appleHealthSummary.latestStepsDate = today;
            if (steps >= 8000) {
              const done = new Set(profileData.checklist.completedByDate[today] || []);
              const stepHab = profileData.checklist.items.find((i) => i.id === "hab_steps" || /steps/i.test(i.label));
              if (stepHab) { done.add(stepHab.id); profileData.checklist.completedByDate[today] = Array.from(done); }
            }
          }
          profileData.devices.appleHealthSummary.workoutsImported = (profileData.devices.appleHealthSummary.workoutsImported || 0) + 1;
          profileData.sessions.unshift({
            id: S.uid("sess"), date: today, timestamp: new Date().toISOString(), title: type, workoutId: null,
            category: isRun ? "treadmill" : (isYoga ? "mobility" : "strength"), minutes: mins, rpe: isYoga ? 3 : 7,
            avgHr: hr, source: "apple_health",
            muscles: isRun ? ["quads", "hamstrings", "glutes", "calves", "core"] : (isYoga ? ["hamstrings", "lowerBack", "shoulders", "glutes"] : ["quads", "glutes", "chest", "lats", "shoulders", "core"]),
            notes: steps ? `${steps.toLocaleString()} steps` : "Apple Watch"
          });
          const done = new Set(profileData.checklist.completedByDate[today] || []);
          const wHab = profileData.checklist.items.find((i) => i.id === "hab_workout" || /workout/i.test(i.label));
          if (wHab) { done.add(wHab.id); profileData.checklist.completedByDate[today] = Array.from(done); }
        });
        return;
      }

      // Add Daily Habit
      if (form.id === "add-habit-form") {
        e.preventDefault();
        const label = (document.getElementById("new-habit-input")?.value || "").trim().slice(0, 36);
        if (!label) return;
        mutateWithUndo(`Added "${label}"`, () => { profileData.checklist.items.push({ id: S.uid("hab"), label }); });
        return;
      }

      // Custom Macro Entry
      if (form.id === "custom-macro-form") {
        e.preventDefault();
        const p = Math.max(0, Number(document.getElementById("cm-protein")?.value) || 0);
        const c = Math.max(0, Number(document.getElementById("cm-carbs")?.value) || 0);
        const f = Math.max(0, Number(document.getElementById("cm-fat")?.value) || 0);
        if (p + c + f <= 0) return;
        const today = S.todayKey();
        ui.customMacroOpen = false;
        mutateWithUndo(`Logged +${p}g P / +${c}g C / +${f}g F`, () => {
          const curr = profileData.macros.logsByDate[today] || { protein: 0, carbs: 0, fat: 0 };
          curr.protein += p; curr.carbs += c; curr.fat += f;
          profileData.macros.logsByDate[today] = curr;
          if (curr.protein >= profileData.macros.targets.protein) {
            const done = new Set(profileData.checklist.completedByDate[today] || []);
            const protHab = profileData.checklist.items.find((i) => i.id === "hab_protein" || /protein/i.test(i.label));
            if (protHab) { done.add(protHab.id); profileData.checklist.completedByDate[today] = Array.from(done); }
          }
        });
        return;
      }

      // Log Workout Session
      if (form.id === "log-session-form") {
        e.preventDefault();
        const wId = document.getElementById("ls-workout")?.value || "";
        const title = (document.getElementById("ls-title")?.value || "").trim();
        const minutes = Number(document.getElementById("ls-minutes")?.value) || 25;
        const focus = document.getElementById("ls-focus")?.value || "full";
        if (!title) return;

        const focusMap = {
          full:      ["quads", "glutes", "chest", "lats", "shoulders", "core"],
          treadmill: ["quads", "hamstrings", "glutes", "calves", "core"],
          upper:     ["chest", "shoulders", "lats", "traps", "biceps", "triceps"],
          lower:     ["quads", "hamstrings", "glutes", "calves", "lowerBack"],
          mobility:  ["core", "lowerBack", "hamstrings", "glutes"]
        };
        const matchedW = wId ? D.getAllWorkouts(profileData.customVideos).find((w) => w.id === wId) : null;
        logSessionRecord({
          title,
          workoutId: matchedW ? matchedW.id : null,
          category: matchedW ? matchedW.category : (focus === "treadmill" ? "treadmill" : focus === "mobility" ? "mobility" : "strength"),
          minutes,
          rpe: ui.logEffort,
          muscles: matchedW ? matchedW.muscles : (focusMap[focus] || focusMap.full),
          notes: ""
        }, `Logged "${title}"`);
        return;
      }

      // Log Lift & PR
      if (form.id === "log-pr-form") {
        e.preventDefault();
        const exercise = (document.getElementById("pr-exercise")?.value || "").trim().slice(0, 48);
        const sets = Math.max(1, Number(document.getElementById("pr-sets")?.value) || 3);
        const reps = Math.max(1, Number(document.getElementById("pr-reps")?.value) || 10);
        const weight = Math.max(0, Number(document.getElementById("pr-weight")?.value) || 0);
        const unit = document.getElementById("pr-unit")?.value || "lb";
        if (!exercise) return;

        const est1rm = unit === "bw" ? 0 : Math.round(weight * (1 + reps / 30));
        const prior = profileData.prs.filter((p) => p.exercise.toLowerCase() === exercise.toLowerCase() && p.unit === unit);
        const bestMetric = prior.reduce((acc, p) => Math.max(acc, unit === "bw" ? p.reps : (p.est1rm || p.weight)), 0);
        const currMetric = unit === "bw" ? reps : (est1rm || weight);
        const isPr = currMetric > bestMetric;

        mutateWithUndo(isPr ? `New PR: ${exercise}!` : `Logged ${exercise}`, () => {
          profileData.prs.unshift({ id: S.uid("pr"), date: S.todayKey(), timestamp: new Date().toISOString(), exercise, sets, reps, weight, unit, est1rm, isPr });
        });
        return;
      }

      // Save Macro Goals
      if (form.id === "macro-targets-form") {
        e.preventDefault();
        const protein = Math.max(30, Number(document.getElementById("mt-protein")?.value) || 140);
        const carbs = Math.max(30, Number(document.getElementById("mt-carbs")?.value) || 220);
        const fat = Math.max(15, Number(document.getElementById("mt-fat")?.value) || 65);
        mutateWithUndo("Saved macro goals", () => { profileData.macros.targets = { protein, carbs, fat }; });
        return;
      }

      // Edit Active Profile
      if (form.id === "edit-profile-form") {
        e.preventDefault();
        S.captureUndo("Updated profile");
        S.updateProfileMeta(profileMeta.id, {
          displayName: document.getElementById("ep-name")?.value || "",
          mode: document.getElementById("ep-mode")?.value || "adult",
          coachPref: document.getElementById("ep-coach")?.value || "mix"
        });
        refreshStore();
        renderAll();
        showUndo("Saved profile");
      }
    });

    // Change Events
    document.addEventListener("change", (e) => {
      const target = e.target;
      if (!profileData) return;

      if (target.id === "ls-workout" && target.value) {
        const w = D.getAllWorkouts(profileData.customVideos).find((x) => x.id === target.value);
        if (w) {
          const titleInp = document.getElementById("ls-title");
          const minInp = document.getElementById("ls-minutes");
          if (titleInp) titleInp.value = w.title;
          if (minInp) minInp.value = w.minutes;
        }
        return;
      }
      if (target.id === "plan-goal-select") {
        profileData.plan.weeklyGoal = Number(target.value) || 5;
        persistProfile();
        showUndo(`Goal: ${profileData.plan.weeklyGoal} / week`);
        return;
      }
      if (target.dataset && target.dataset.planDay) {
        profileData.plan.days[target.dataset.planDay] = target.value.trim().slice(0, 60);
        persistProfile();
        return;
      }
      if (target.id === "low-power-glass-toggle") {
        profileData.lowPowerGlass = target.checked;
        persistProfile();
        applyTheme(profileData.theme, profileData.seasonOverride, profileData.lowPowerGlass);
        if (ui.viewer3D) ui.viewer3D.refreshTheme();
        return;
      }
      if (target.id === "repeat-weekly-plan-toggle" || target.id === "pref-repeat-week-toggle") {
        profileData.repeatWeeklyPlan = target.checked;
        persistProfile();
        renderOptionAHome();
        mount3DViewerIfPresent();
        return;
      }
      if (target.id === "pref-default-mode") {
        profileData.workoutMode = target.value;
        persistProfile();
        renderAll();
        return;
      }
      if (target.id === "pref-day-focus") {
        const dayKey = getActiveDayKey();
        if (!profileData.customWeeklyPlan[dayKey]) profileData.customWeeklyPlan[dayKey] = { focus: target.value, items: [] };
        else profileData.customWeeklyPlan[dayKey].focus = target.value;
        profileData.focusOverride = "auto";
        persistProfile();
        renderAll();
        return;
      }

      // Apple Health File Import
      if (target.id === "import-apple-health-file" && target.files && target.files[0]) {
        if (!profileData.devices.permissionGranted) { target.value = ""; return; }
        const file = target.files[0];
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = DEV.parseAppleHealthFile(reader.result, file.name);
            let added = 0;
            mutateWithUndo("Imported Apple Health", () => {
              const existingKeys = new Set(profileData.sessions.map((s) => `${s.date}|${s.title}|${s.minutes}`));
              parsed.workouts.forEach((w) => {
                const k = `${w.date}|${w.title}|${w.minutes}`;
                if (!existingKeys.has(k)) { existingKeys.add(k); profileData.sessions.push({ id: S.uid("sess"), ...w }); added++; }
              });
              profileData.sessions.sort((a, b) => Date.parse(b.timestamp || b.date) - Date.parse(a.timestamp || a.date));
              if (parsed.heightCm) profileData.bodyStats.heightCm = parsed.heightCm;
              if (parsed.weightKg) {
                profileData.bodyStats.weightKg = parsed.weightKg;
                profileData.bodyStats.updatedAt = new Date().toISOString();
                profileData.bodyStats.history.unshift({ id: S.uid("wt"), date: parsed.weightDate || S.todayKey(), weightKg: parsed.weightKg, note: "Apple Health" });
                profileData.bodyStats.history = profileData.bodyStats.history.slice(0, 60);
              }
              if (parsed.restingHr) profileData.devices.appleHealthSummary.restingHr = parsed.restingHr;
              if (parsed.avgHr) profileData.devices.appleHealthSummary.lastAvgHr = parsed.avgHr;
              if (parsed.latestSteps) {
                profileData.devices.appleHealthSummary.latestSteps = parsed.latestSteps;
                profileData.devices.appleHealthSummary.latestStepsDate = parsed.latestStepsDate;
                if (parsed.latestStepsDate === S.todayKey() && parsed.latestSteps >= 8000) {
                  const done = new Set(profileData.checklist.completedByDate[parsed.latestStepsDate] || []);
                  const stepHab = profileData.checklist.items.find((i) => i.id === "hab_steps" || /steps/i.test(i.label));
                  if (stepHab) { done.add(stepHab.id); profileData.checklist.completedByDate[parsed.latestStepsDate] = Array.from(done); }
                }
              }
              profileData.devices.appleHealthSummary.workoutsImported = (profileData.devices.appleHealthSummary.workoutsImported || 0) + added;
              profileData.devices.lastAppleHealthImportAt = new Date().toISOString();
            });
            showUndo(`Synced ${added} Apple Health workout${added === 1 ? "" : "s"}`);
          } catch (err) {
            window.alert(`Could not read Apple Health file: ${err.message}`);
          } finally { target.value = ""; }
        };
        reader.readAsText(file);
        return;
      }

      // Restore Backup JSON/CSV
      if (target.id === "import-backup-file" && target.files && target.files[0]) {
        const file = target.files[0];
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const res = S.importBackupText(reader.result, file.name);
            refreshStore(); renderAll();
            showUndo(res.type === "csv" ? `Imported ${res.count} CSV workout(s)` : "Backup restored");
          } catch (err) {
            window.alert(`Could not restore file: ${err.message}`);
          } finally { target.value = ""; }
        };
        reader.readAsText(file);
      }
    });

    // Smart Live Search Input
    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "workout-search-input") {
        ui.workoutSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderWorkoutsView();
        mount3DViewerIfPresent();
        const inp = document.getElementById("workout-search-input");
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    // Browse Grid: Add Custom YouTube Workout with Duration, Type & Exercise Bullets
    document.addEventListener("submit", (e) => {
      if (e.target && e.target.id === "browse-add-custom-form") {
        e.preventDefault();
        if (!profileData) return;
        const urlVal = (document.getElementById("custom-yt-url")?.value || "").trim();
        const titleVal = (document.getElementById("custom-yt-title")?.value || "").trim();
        const durVal = Number(document.getElementById("custom-yt-duration")?.value) || 20;
        const typeVal = document.getElementById("custom-yt-type")?.value || "strength";
        const bulletsRaw = (document.getElementById("custom-yt-bullets")?.value || "").trim();

        const ytId = DEV.extractYouTubeId ? DEV.extractYouTubeId(urlVal) : (urlVal.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) || [])[1];
        if (!ytId) {
          showNotice("Please paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).");
          return;
        }
        const bullets = bulletsRaw
          ? bulletsRaw.split(/\n|,/).map((s) => s.trim()).filter(Boolean).slice(0, 5)
          : ["Warm-up & mobility prep", "Main custom workout session", "Cool-down stretch"];
        const customId = `custom-${ytId}`;
        const typeMeta = D.getWorkoutTypeMeta(typeVal);
        const newVideo = {
          id: customId,
          audience: "all",
          ytId,
          title: titleVal || `${durVal}-Min Custom ${typeMeta.label}`,
          creator: "Custom Link",
          channelId: null,
          trustedTop10: false,
          category: typeVal,
          workoutType: typeVal,
          coach: "mix",
          minutes: durVal,
          intensity: "Moderate",
          rpe: 7,
          muscles: ["quads", "glutes", "core", "chest"],
          tags: [typeMeta.label, `${durVal} Min`, "Custom Link"],
          cues: bullets.join(" · "),
          exercises: bullets,
          breakdown: {
            warmup: bullets[0] || "2–3 min warm-up",
            main: bullets.slice(1, -1).join("; ") || bullets[0] || "Main custom session",
            cooldown: bullets[bullets.length - 1] || "2 min cool-down"
          }
        };
        mutateWithUndo(`Added "${newVideo.title}"`, () => {
          profileData.customVideos = profileData.customVideos.filter((v) => v.id !== customId);
          profileData.customVideos.unshift(newVideo);
        });
        ui.addCustomOpen = false;
        ui.browseDuration = "all";
        ui.browseType = "all";
        renderAll();
        return;
      }

      if (e.target && e.target.id === "pref-music-playlist-form") {
        e.preventDefault();
        if (!profileData) return;
        const raw = (document.getElementById("pref-music-playlist-input")?.value || "").trim();
        if (raw && !sanitizeExternalUrl(raw)) {
          showNotice("Please enter a valid https:// YouTube Music playlist URL.");
          return;
        }
        profileData.musicPlaylistUrl = raw ? sanitizeExternalUrl(raw) : "";
        persistProfile();
        renderOptionAHome();
        showNotice(profileData.musicPlaylistUrl ? "YouTube Music playlist saved for this profile." : "YouTube Music playlist cleared.");
        return;
      }

      if (e.target && e.target.id === "settings-yt-api-key-form") {
        e.preventDefault();
        if (!profileData) return;
        const val = (document.getElementById("settings-yt-api-key-input")?.value || "").trim();
        profileData.ytApiKey = val;
        ui.ytApiResults = [];
        ui.ytApiError = "";
        persistProfile();
        renderSettingsView();
        showNotice(val ? "YouTube API key saved locally on this device." : "Local YouTube API key cleared.");
        return;
      }

      if (e.target && e.target.id === "pref-paste-yt-form") {
        e.preventDefault();
        if (!profileData) return;
        const inp = document.getElementById("pref-yt-url-input");
        const raw = inp ? inp.value.trim() : "";
        const ytId = DEV.extractYouTubeId ? DEV.extractYouTubeId(raw) : (raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) || [])[1];
        if (!ytId) {
          ui.ytImportStatus = "Paste a valid YouTube link (e.g. youtube.com/watch?v=...).";
          renderOptionAHome();
          return;
        }
        const customId = `custom-${ytId}`;
        if (!profileData.customVideos.some((v) => v.id === customId)) {
          profileData.customVideos.unshift({
            id: customId,
            audience: "all",
            ytId,
            title: "Custom YouTube Workout",
            creator: "Custom Link",
            channelId: null,
            trustedTop10: false,
            category: "strength",
            workoutType: "strength",
            coach: "mix",
            minutes: 20,
            intensity: "Moderate",
            rpe: 7,
            muscles: ["quads", "glutes", "core", "chest"],
            tags: ["Custom Link"],
            cues: "Added from Preferences.",
            exercises: ["Warm-up prep", "Main custom YouTube workout", "Cool-down stretch"],
            breakdown: { warmup: "2–3 min warm-up", main: "Custom YouTube workout session", cooldown: "2 min cool-down" }
          });
        }
        profileData.workoutMode = "youtube";
        profileData.selectedWorkoutId = customId;
        ui.activeWorkoutId = customId;
        ui.ytStartOffset = 0;
        ui.ytImportStatus = "Custom video loaded!";
        ui.playerActive = true;
        ui.timerSeconds = 0;
        startTimer();
        persistProfile();
        renderAll();
      }
    });

    // Screen Wake Lock lifecycle guards
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") releaseWakeLock();
      else if (document.visibilityState === "visible" && shouldKeepAwake()) void requestWakeLock(false);
    });
    window.addEventListener("pagehide", releaseWakeLock);
    window.addEventListener("beforeunload", releaseWakeLock);

    // Keyboard Support
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (ui.fillScreen) { setFillScreen(false); return; }
        if (ui.previewWorkoutId) { closePreviewModal(); return; }
        closeGuideModal();
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("browse-card")) {
        e.preventDefault();
        openPreviewModal(e.target.dataset.previewWorkout);
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.dataset && e.target.dataset.muscle) {
        e.preventDefault();
        ui.selectedMuscle = e.target.dataset.muscle;
        if (ui.view === "tools" && ui.toolsTab === "recovery") renderRecoveryView();
      }
    });
  }

  function renderVersionBadge() {
    const badge = document.getElementById("app-version-badge");
    const fullEl = document.getElementById("app-version-full");
    const compactEl = document.getElementById("app-version-compact");
    if (!badge) return;
    const fullText = `${APP_VERSION} • ${LAST_BUILD_AT}`;
    const shortBuild = LAST_BUILD_AT.replace(/,\s*\d{4}\s+/, " · ");
    badge.title = `Build ${fullText}`;
    badge.setAttribute("aria-label", `Version ${APP_VERSION}, last built ${LAST_BUILD_AT}`);
    if (fullEl) {
      fullEl.innerHTML = `<span class="version-badge-ver">${esc(APP_VERSION)}</span><span class="version-badge-sep" aria-hidden="true">•</span><span class="version-badge-date">${esc(LAST_BUILD_AT)}</span>`;
    }
    if (compactEl) {
      compactEl.innerHTML = `<span class="version-badge-ver">${esc(APP_VERSION)}</span><span class="version-badge-date">${esc(shortBuild)}</span>`;
    }
  }

  function init() {
    renderVersionBadge();
    bindEvents();
    refreshStore();
    if (!profileMeta || !profileData) {
      checkIOSSafariTip();
      openOnboardingModal("first");
    } else {
      renderAll();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
