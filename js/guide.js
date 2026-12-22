/* ==========================================================================
   PULSE STUDIO — Concise Plain-English "How It Works" Guide
   Scannable, everyday wording for non-technical users.
   ========================================================================== */

(function (global) {
  "use strict";

  const GUIDE_SECTIONS = [
    {
      id: "home",
      badge: "Home",
      title: "Your Daily Dashboard",
      summary: "Start today's workout, check readiness, tick daily habits, and log protein — all in 1 tap.",
      helps: [
        "Today's Workout: Tap Start Session to watch right here (Youth mode opens with the 3D Form Guide & Split Mixer).",
        "Readiness (0–100): Tap how you slept, energy, and soreness to see if today is for pushing hard or going lighter.",
        "Habits & Protein: Check off daily habits (resets fresh each morning) and tap +10g / +25g for quick protein.",
        "Year Dots: Every finished workout lights up a square so you can see your streak at a glance."
      ]
    },
    {
      id: "workouts",
      badge: "Workouts",
      title: "Top-10 Trusted YouTube Search",
      summary: "Search workouts like normal YouTube — curated strictly around 10 proven, trusted fitness channels.",
      helps: [
        "Type any workout topic (like 'treadmill', 'dumbbells', 'no jumping', or 'yoga') for instant playable matches.",
        "Open Filters & Top 10 Channels to filter by coach or jump straight into a Top 10 channel's YouTube search.",
        "Found a video on YouTube? Paste its link right into the search bar to verify the channel, save it, and play it here."
      ]
    },
    {
      id: "recovery",
      badge: "Recovery",
      title: "Muscle Map & Stretch Reset",
      summary: "Colors muscles worked in the last 3 days so you stay balanced and recover smart.",
      helps: [
        "Mint/Green = Fresh · Gold = Recently worked · Coral/Red = Tired (give it a stretch or light day).",
        "Tap any body part on the Front or Back map for a quick stretch tip, then launch a short yoga flow."
      ]
    },
    {
      id: "devices",
      badge: "Devices",
      title: "Apple Watch, iPhone Health & Bluetooth",
      summary: "Permission-based — nothing connects or reads your health data until you tap Allow.",
      helps: [
        "1. Turn on permission inside Recovery → Devices & Health (turn it off anytime).",
        "2. Apple Watch / iPhone Health: Open the iPhone Health app (pink heart) → tap your profile circle → Export All Health Data → unzip in Files → tap Import Apple Health File here.",
        "3. Everyday shortcut: Use the 5-second Quick Watch Check-In to log minutes, heart rate, and steps without exporting a file.",
        "4. Bluetooth heart-rate straps (Polar, Garmin, Wahoo): Pair live in Chrome on desktop or Android for live BPM & zones."
      ]
    },
    {
      id: "log",
      badge: "Log",
      title: "Workout Diary & Personal Bests",
      summary: "Track completed workouts and strength lifts with automatic NEW PR badges and 1-tap Undo.",
      helps: [
        "Switch between + Workout and + Lift / PR at the top to log in seconds.",
        "Finished inline videos and Apple Watch syncs automatically show up in your history."
      ]
    },
    {
      id: "plan",
      badge: "Plan",
      title: "Height, Weight & Weekly Plan",
      summary: "Save your height & weight privately on this device, customize your weekly days, and set nutrition goals.",
      helps: [
        "Switch freely between US (ft / lb) and Metric (cm / kg).",
        "Use the 1-tap Protein Goal button to estimate a ballpark daily target from your weight."
      ]
    },
    {
      id: "privacy",
      badge: "Backups",
      title: "Private On-Device Storage (Save a Copy!)",
      summary: "Think of PULSE STUDIO like a private fitness notebook inside your browser — no account, no cloud.",
      helps: [
        "Clearing browser history or switching phones erases local data unless you save a copy.",
        "Tap Save My Backup Copy in Settings (or Devices) once a week and store the file in Apple Files or iCloud Drive.",
        "On iPhone/iPad Safari, tap Share → Add to Home Screen for full-screen mode and safer local storage."
      ]
    }
  ];

  function renderGuideModalBodyHTML(focusSectionId) {
    return `
      <div class="guide-cards" style="margin-top:0;">
        ${GUIDE_SECTIONS.map((sec) => `
          <details class="guide-card"${(!focusSectionId && sec.id === "home") || focusSectionId === sec.id ? " open" : ""}>
            <summary class="guide-summary">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <span class="badge accent">${sec.badge}</span>
                <strong style="font-size:14.5px;">${sec.title}</strong>
              </div>
              <span class="guide-chevron" aria-hidden="true">▾</span>
            </summary>
            <div class="guide-body">
              <p style="margin:0 0 8px;font-size:13.5px;color:var(--text);font-weight:600;">${sec.summary}</p>
              <ul class="cue-list" style="gap:5px;">
                ${sec.helps.map((line) => `<li>${line}</li>`).join("")}
              </ul>
            </div>
          </details>
        `).join("")}
      </div>
    `;
  }

  global.PulseGuide = {
    GUIDE_SECTIONS,
    renderGuideModalBodyHTML
  };
})(window);
