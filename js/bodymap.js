/* ==========================================================================
   PULSE STUDIO — Front/Back Inline SVG Muscle Recovery Map & 72h Load Engine
   Automatically classifies muscle groups (Recovered / Active / Fatigued)
   from workouts logged over the trailing 72 hours.
   ========================================================================== */

(function (global) {
  "use strict";

  const WINDOW_HOURS = 72;

  function computeMuscleRecovery(sessions, nowMs) {
    const now = nowMs || Date.now();
    const muscles = global.PulseData.MUSCLES;
    const statusMap = {};

    Object.keys(muscles).forEach((key) => {
      statusMap[key] = {
        id: key,
        label: muscles[key].label,
        tip: muscles[key].tip,
        load: 0,
        state: "recovered",
        stateLabel: "Recovered",
        hoursAgo: null,
        recentSessions: []
      };
    });

    (sessions || []).forEach((s) => {
      const ts = Date.parse(s.timestamp || (s.date + "T12:00:00"));
      if (isNaN(ts)) return;
      const ageHours = (now - ts) / 3600000;
      if (ageHours < -1 || ageHours > WINDOW_HOURS) return;

      const clampedAge = Math.max(0, ageHours);
      const decay = clampedAge <= 24 ? 1.0 : (clampedAge <= 48 ? 0.62 : 0.32);
      const durFactor = Math.max(0.65, Math.min(1.55, (Number(s.minutes) || 20) / 25));
      const rpeFactor = Math.max(0.4, Math.min(1.45, (Number(s.rpe) || 6) / 7));
      const impact = decay * durFactor * rpeFactor;

      (s.muscles || []).forEach((mKey) => {
        if (!statusMap[mKey]) return;
        statusMap[mKey].load += impact;
        if (statusMap[mKey].hoursAgo === null || clampedAge < statusMap[mKey].hoursAgo) {
          statusMap[mKey].hoursAgo = Math.round(clampedAge);
        }
        statusMap[mKey].recentSessions.push({
          title: s.title,
          date: s.date,
          hoursAgo: Math.round(clampedAge),
          minutes: s.minutes
        });
      });
    });

    let recoveredCount = 0;
    let activeCount = 0;
    let fatiguedCount = 0;

    Object.keys(statusMap).forEach((key) => {
      const item = statusMap[key];
      if (item.load >= 1.05) {
        item.state = "fatigued";
        item.stateLabel = "Fatigued";
        fatiguedCount++;
      } else if (item.load >= 0.42) {
        item.state = "active";
        item.stateLabel = "Active";
        activeCount++;
      } else {
        item.state = "recovered";
        item.stateLabel = "Recovered";
        recoveredCount++;
      }
      item.load = Math.round(item.load * 100) / 100;
    });

    return {
      map: statusMap,
      counts: { recovered: recoveredCount, active: activeCount, fatigued: fatiguedCount }
    };
  }

  function zoneAttrs(id, statusMap, selectedId) {
    const info = statusMap[id] || { label: id, state: "recovered", stateLabel: "Recovered" };
    const sel = selectedId === id ? " selected" : "";
    return `class="muscle-zone${sel}" data-muscle="${id}" data-state="${info.state}" role="button" tabindex="0" aria-label="${info.label}: ${info.stateLabel}"`;
  }

  function renderFrontSVG(statusMap, selectedId) {
    const z = (id) => zoneAttrs(id, statusMap, selectedId);
    return `
      <svg class="anatomy-svg" viewBox="0 0 180 340" aria-label="Front muscle recovery map">
        <!-- Head & Neck Silhouette -->
        <circle class="body-silhouette" cx="90" cy="30" r="18"/>
        <rect class="body-silhouette" x="82" y="47" width="16" height="14" rx="5"/>
        <!-- Torso & Arms & Legs Silhouette Base -->
        <path class="body-silhouette" d="M56,64 C68,58 112,58 124,64 L142,84 L152,162 L140,164 L128,108 L122,170 L132,320 L110,320 L95,212 L85,212 L70,320 L48,320 L58,170 L52,108 L40,164 L28,162 L38,84 Z"/>

        <!-- Shoulders (Front Delts) -->
        <ellipse ${z("shoulders")} cx="54" cy="79" rx="13" ry="11"/>
        <ellipse ${z("shoulders")} cx="126" cy="79" rx="13" ry="11"/>

        <!-- Chest (Pectorals) -->
        <path ${z("chest")} d="M64,74 Q90,70 116,74 L114,104 Q90,111 66,104 Z"/>

        <!-- Biceps -->
        <rect ${z("biceps")} x="36" y="94" width="13" height="36" rx="6" transform="rotate(8 42 112)"/>
        <rect ${z("biceps")} x="131" y="94" width="13" height="36" rx="6" transform="rotate(-8 138 112)"/>

        <!-- Core / Abdominals -->
        <rect ${z("core")} x="72" y="110" width="36" height="54" rx="10"/>

        <!-- Quads -->
        <path ${z("quads")} d="M60,174 L86,174 L84,242 Q72,248 58,238 Z"/>
        <path ${z("quads")} d="M94,174 L120,174 L122,238 Q108,248 96,242 Z"/>

        <!-- Calves / Lower Legs -->
        <path ${z("calves")} d="M58,256 L77,256 L74,312 L56,312 Z"/>
        <path ${z("calves")} d="M103,256 L122,256 L124,312 L106,312 Z"/>
      </svg>
    `;
  }

  function renderBackSVG(statusMap, selectedId) {
    const z = (id) => zoneAttrs(id, statusMap, selectedId);
    return `
      <svg class="anatomy-svg" viewBox="0 0 180 340" aria-label="Back muscle recovery map">
        <!-- Head & Neck Silhouette -->
        <circle class="body-silhouette" cx="90" cy="30" r="18"/>
        <rect class="body-silhouette" x="82" y="47" width="16" height="14" rx="5"/>
        <!-- Back Silhouette Base -->
        <path class="body-silhouette" d="M56,64 C68,58 112,58 124,64 L142,84 L152,162 L140,164 L128,108 L122,170 L132,320 L110,320 L95,212 L85,212 L70,320 L48,320 L58,170 L52,108 L40,164 L28,162 L38,84 Z"/>

        <!-- Upper Back / Traps -->
        <path ${z("traps")} d="M72,58 L108,58 L122,82 L90,104 L58,82 Z"/>

        <!-- Lats -->
        <path ${z("lats")} d="M62,92 L84,108 L80,142 L64,134 Z"/>
        <path ${z("lats")} d="M118,92 L96,108 L100,142 L116,134 Z"/>

        <!-- Triceps -->
        <rect ${z("triceps")} x="36" y="94" width="13" height="36" rx="6" transform="rotate(8 42 112)"/>
        <rect ${z("triceps")} x="131" y="94" width="13" height="36" rx="6" transform="rotate(-8 138 112)"/>

        <!-- Lower Back -->
        <rect ${z("lowerBack")} x="74" y="138" width="32" height="28" rx="8"/>

        <!-- Glutes -->
        <ellipse ${z("glutes")} cx="74" cy="182" rx="16" ry="15"/>
        <ellipse ${z("glutes")} cx="106" cy="182" rx="16" ry="15"/>

        <!-- Hamstrings -->
        <path ${z("hamstrings")} d="M60,200 L86,200 L84,248 L60,248 Z"/>
        <path ${z("hamstrings")} d="M94,200 L120,200 L120,248 L96,248 Z"/>

        <!-- Calves -->
        <path ${z("calves")} d="M58,256 L77,256 L74,312 L56,312 Z"/>
        <path ${z("calves")} d="M103,256 L122,256 L124,312 L106,312 Z"/>
      </svg>
    `;
  }

  function renderBodyMapHTML(recovery, selectedMuscleId, opts) {
    const compact = Boolean(opts && opts.compact);
    const selId = (selectedMuscleId && recovery.map[selectedMuscleId]) ? selectedMuscleId : "quads";
    const info = recovery.map[selId];
    const badgeClass = info.state === "fatigued" ? "danger" : (info.state === "active" ? "warn" : "good");
    const lastText = info.hoursAgo === null
      ? "Fresh — ready to train."
      : `Worked ~${info.hoursAgo}h ago.`;

    const colorVar = (st) => st === "fatigued"
      ? "var(--muscle-fatigued)"
      : (st === "active" ? "var(--muscle-active)" : "var(--muscle-recovered)");

    const chips = compact ? "" : `
      <div class="muscle-list-mini" style="margin-top:4px;">
        ${Object.values(recovery.map).map((m) => `
          <button type="button" class="muscle-chip${m.id === selId ? " selected" : ""}" data-muscle-pick="${m.id}">
            <span class="muscle-chip-dot" style="background:${colorVar(m.state)}"></span>
            <span>${m.label}</span>
          </button>
        `).join("")}
      </div>
    `;

    return `
      <div class="bodymap-legend">
        <span class="legend-dot recovered">Fresh (${recovery.counts.recovered})</span>
        <span class="legend-dot active">Active (${recovery.counts.active})</span>
        <span class="legend-dot fatigued">Tired (${recovery.counts.fatigued})</span>
      </div>
      <div class="${compact ? "" : "bodymap-layout"}" style="${compact ? "display:flex;flex-direction:column;gap:10px;" : ""}">
        <div class="bodymap-svgs">
          <div class="bodymap-side">
            <span class="bodymap-side-label">Front</span>
            ${renderFrontSVG(recovery.map, selId)}
          </div>
          <div class="bodymap-side">
            <span class="bodymap-side-label">Back</span>
            ${renderBackSVG(recovery.map, selId)}
          </div>
        </div>
        <div class="muscle-inspector">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:14.5px;">${info.label}</strong>
            <span class="badge ${badgeClass}">${info.stateLabel}</span>
          </div>
          <p class="card-sub" style="margin:0;">${lastText} ${info.tip}</p>
          ${chips}
        </div>
      </div>
    `;
  }

  global.PulseBodyMap = {
    computeMuscleRecovery,
    renderBodyMapHTML
  };
})(window);
