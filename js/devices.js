/* ==========================================================================
   PULSE STUDIO — Bluetooth Heart Rate, Apple Watch / iPhone Health Importer
   & Trusted YouTube URL Resolver
   Permission-based, 100% browser-local, zero cloud upload, zero API keys.
   ========================================================================== */

(function (global) {
  "use strict";

  // ---------- 1. Live Web Bluetooth Heart Rate Monitor ----------
  const bt = {
    supported: typeof navigator !== "undefined" && Boolean(navigator.bluetooth),
    connected: false,
    connecting: false,
    device: null,
    characteristic: null,
    deviceName: "",
    currentBpm: null,
    samples: [], // last 36 readings for sparkline + avg/peak
    peakBpm: null,
    avgBpm: null,
    statusText: "Not connected",
    onUpdate: null
  };

  function getHeartRateZone(bpm) {
    if (!bpm) return { zone: 0, label: "Waiting for pulse", cls: "" };
    if (bpm < 110) return { zone: 1, label: "Zone 1 · Easy Warm-Up", cls: "good" };
    if (bpm < 130) return { zone: 2, label: "Zone 2 · Fat Burn & Base", cls: "good" };
    if (bpm < 150) return { zone: 3, label: "Zone 3 · Steady Cardio", cls: "accent" };
    if (bpm < 168) return { zone: 4, label: "Zone 4 · Hard Push", cls: "warn" };
    return { zone: 5, label: "Zone 5 · Max Effort", cls: "danger" };
  }

  function parseHeartRateValue(dataView) {
    const flags = dataView.getUint8(0);
    const is16Bit = (flags & 0x01) !== 0;
    return is16Bit ? dataView.getUint16(1, true) : dataView.getUint8(1);
  }

  function emitBtUpdate() {
    if (typeof bt.onUpdate === "function") bt.onUpdate(getBluetoothSnapshot());
  }

  function getBluetoothSnapshot() {
    return {
      supported: bt.supported,
      connected: bt.connected,
      connecting: bt.connecting,
      deviceName: bt.deviceName,
      currentBpm: bt.currentBpm,
      peakBpm: bt.peakBpm,
      avgBpm: bt.avgBpm,
      samples: bt.samples.slice(),
      zone: getHeartRateZone(bt.currentBpm),
      statusText: bt.statusText
    };
  }

  function resetBluetoothSessionStats() {
    bt.samples = [];
    bt.peakBpm = bt.currentBpm;
    bt.avgBpm = bt.currentBpm;
    emitBtUpdate();
  }

  async function connectBluetoothHR() {
    if (!bt.supported) {
      throw new Error("This browser does not support live Bluetooth pairing (Safari on iPhone/iPad restricts webpage Bluetooth). Use Chrome on desktop/Android for live heart-rate straps, or use Apple Health sync below.");
    }
    bt.connecting = true;
    bt.statusText = "Waiting for you to pick your sensor...";
    emitBtUpdate();

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ["heart_rate"] }],
        optionalServices: ["battery_service", "device_information"]
      });

      bt.device = device;
      bt.deviceName = device.name || "Bluetooth Heart Rate Sensor";
      bt.statusText = `Connecting to ${bt.deviceName}...`;
      emitBtUpdate();

      device.addEventListener("gattserverdisconnected", () => {
        bt.connected = false;
        bt.connecting = false;
        bt.currentBpm = null;
        bt.statusText = "Sensor disconnected";
        emitBtUpdate();
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService("heart_rate");
      const char = await service.getCharacteristic("heart_rate_measurement");
      bt.characteristic = char;

      char.addEventListener("characteristicvaluechanged", (ev) => {
        const bpm = parseHeartRateValue(ev.target.value);
        if (bpm > 25 && bpm < 240) {
          bt.currentBpm = bpm;
          bt.samples.push(bpm);
          if (bt.samples.length > 180) bt.samples.shift();
          bt.peakBpm = bt.peakBpm ? Math.max(bt.peakBpm, bpm) : bpm;
          const sum = bt.samples.reduce((a, b) => a + b, 0);
          bt.avgBpm = Math.round(sum / bt.samples.length);
          emitBtUpdate();
        }
      });

      await char.startNotifications();
      bt.connected = true;
      bt.connecting = false;
      bt.statusText = `Connected to ${bt.deviceName}`;
      emitBtUpdate();
      return getBluetoothSnapshot();
    } catch (err) {
      bt.connecting = false;
      bt.connected = false;
      bt.statusText = err && err.name === "NotFoundError"
        ? "Pairing cancelled — no sensor selected"
        : `Could not connect: ${err.message || err}`;
      emitBtUpdate();
      throw err;
    }
  }

  function disconnectBluetoothHR() {
    try {
      if (bt.device && bt.device.gatt && bt.device.gatt.connected) {
        bt.device.gatt.disconnect();
      }
    } catch (_) {}
    bt.connected = false;
    bt.connecting = false;
    bt.currentBpm = null;
    bt.statusText = "Disconnected";
    emitBtUpdate();
  }

  function renderHeartRateSparklineSVG(samples) {
    if (!samples || samples.length < 2) {
      return `<div class="card-sub" style="padding:10px 0;">Live heart-rate line appears once your sensor sends pulses.</div>`;
    }
    const pts = samples.slice(-36);
    const min = Math.min(...pts) - 5;
    const max = Math.max(...pts) + 5;
    const span = Math.max(10, max - min);
    const w = 280;
    const h = 54;
    const coords = pts.map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:54px;display:block;" aria-label="Live heart rate trend">
        <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${coords}"/>
      </svg>
    `;
  }

  // ---------- 2. Apple Watch & iPhone Health Importer (XML & CSV) ----------
  const HK_WORKOUT_MAP = {
    HKWorkoutActivityTypeRunning:                  { label: "Apple Watch Run",             cat: "treadmill", rpe: 7, muscles: ["quads", "hamstrings", "glutes", "calves", "core"] },
    HKWorkoutActivityTypeWalking:                  { label: "Apple Watch Walk",            cat: "mobility",  rpe: 4, muscles: ["calves", "quads", "glutes"] },
    HKWorkoutActivityTypeTraditionalStrengthTraining: { label: "Apple Watch Strength",     cat: "strength",  rpe: 7, muscles: ["quads", "glutes", "chest", "lats", "shoulders", "core"] },
    HKWorkoutActivityTypeFunctionalStrengthTraining:  { label: "Apple Watch Functional Strength", cat: "strength", rpe: 7, muscles: ["quads", "glutes", "chest", "lats", "shoulders", "core"] },
    HKWorkoutActivityTypeHighIntensityIntervalTraining: { label: "Apple Watch HIIT",       cat: "strength",  rpe: 8, muscles: ["quads", "glutes", "core", "shoulders", "calves"] },
    HKWorkoutActivityTypeYoga:                     { label: "Apple Watch Yoga",            cat: "mobility",  rpe: 3, muscles: ["hamstrings", "lowerBack", "glutes", "shoulders"] },
    HKWorkoutActivityTypeCycling:                  { label: "Apple Watch Cycling",         cat: "treadmill", rpe: 7, muscles: ["quads", "glutes", "calves", "hamstrings"] },
    HKWorkoutActivityTypeCoreTraining:             { label: "Apple Watch Core",            cat: "strength",  rpe: 6, muscles: ["core", "lowerBack", "glutes"] },
    HKWorkoutActivityTypeSwimming:                 { label: "Apple Watch Swim",            cat: "strength",  rpe: 7, muscles: ["lats", "shoulders", "core", "quads"] },
    HKWorkoutActivityTypeBasketball:               { label: "Apple Watch Basketball",      cat: "youth",     rpe: 8, muscles: ["quads", "calves", "glutes", "core", "shoulders"] },
    HKWorkoutActivityTypeSoccer:                   { label: "Apple Watch Soccer",          cat: "youth",     rpe: 8, muscles: ["quads", "hamstrings", "calves", "glutes", "core"] },
    HKWorkoutActivityTypeFlexibility:              { label: "Apple Watch Mobility",        cat: "mobility",  rpe: 2, muscles: ["hamstrings", "lowerBack", "shoulders", "glutes"] }
  };

  function getAttr(tag, name) {
    const rx = new RegExp(`${name}="([^"]*)"`, "i");
    const m = tag.match(rx);
    return m ? m[1] : "";
  }

  function parseAppleDate(str) {
    if (!str) return { date: global.PulseStorage.todayKey(), iso: new Date().toISOString() };
    const datePart = str.slice(0, 10);
    // Apple Health dates look like "2026-12-21 08:30:00 -0500"
    const normalized = str.replace(" ", "T").replace(/ ([+-]\d{2})(\d{2})$/, "$1:$2");
    const ts = Date.parse(normalized);
    return {
      date: /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : global.PulseStorage.todayKey(),
      iso: isNaN(ts) ? new Date().toISOString() : new Date(ts).toISOString()
    };
  }

  function parseAppleHealthXML(xmlText) {
    const result = {
      workouts: [],
      heightCm: null,
      weightKg: null,
      weightDate: null,
      restingHr: null,
      avgHr: null,
      latestSteps: null,
      latestStepsDate: null
    };

    // 1. Parse <Workout ...> tags (keep last 90 days max or up to 120 most recent workouts)
    const workoutMatches = xmlText.match(/<Workout\b[^>]*>/g) || [];
    workoutMatches.forEach((tag) => {
      const type = getAttr(tag, "workoutActivityType");
      const dur = parseFloat(getAttr(tag, "duration")) || 20;
      const startRaw = getAttr(tag, "startDate");
      const parsedDate = parseAppleDate(startRaw);
      const info = HK_WORKOUT_MAP[type] || {
        label: `Apple Watch ${(type || "Workout").replace("HKWorkoutActivityType", "").replace(/([A-Z])/g, " $1").trim()}`,
        cat: "strength",
        rpe: 6,
        muscles: ["quads", "glutes", "core"]
      };
      result.workouts.push({
        date: parsedDate.date,
        timestamp: parsedDate.iso,
        title: info.label,
        category: info.cat,
        minutes: Math.max(5, Math.min(240, Math.round(dur))),
        rpe: info.rpe,
        muscles: info.muscles,
        source: "apple_health",
        notes: "Imported from Apple Watch / iPhone Health"
      });
    });

    // 2. Parse <Record ...> tags for Height, Weight, Resting HR, Heart Rate, Steps
    const recordMatches = xmlText.match(/<Record\b[^>]*>/g) || [];
    let latestHeightTs = 0;
    let latestWeightTs = 0;
    let latestRhrTs = 0;
    const hrValues = [];
    const stepsByDate = {};

    recordMatches.forEach((tag) => {
      const type = getAttr(tag, "type");
      const val = parseFloat(getAttr(tag, "value"));
      if (isNaN(val)) return;
      const unit = getAttr(tag, "unit").toLowerCase();
      const startRaw = getAttr(tag, "startDate");
      const { date, iso } = parseAppleDate(startRaw);
      const ts = Date.parse(iso) || 0;

      if (type === "HKQuantityTypeIdentifierHeight" && ts >= latestHeightTs) {
        latestHeightTs = ts;
        if (unit === "cm") result.heightCm = Math.round(val * 10) / 10;
        else if (unit === "m") result.heightCm = Math.round(val * 100 * 10) / 10;
        else if (unit === "ft") result.heightCm = Math.round(val * 30.48 * 10) / 10;
        else if (unit === "in") result.heightCm = Math.round(val * 2.54 * 10) / 10;
      } else if (type === "HKQuantityTypeIdentifierBodyMass" && ts >= latestWeightTs) {
        latestWeightTs = ts;
        result.weightDate = date;
        if (unit === "kg") result.weightKg = Math.round(val * 10) / 10;
        else if (unit === "lb") result.weightKg = global.PulseStorage.lbToKg(val);
      } else if (type === "HKQuantityTypeIdentifierRestingHeartRate" && ts >= latestRhrTs) {
        latestRhrTs = ts;
        result.restingHr = Math.round(val);
      } else if (type === "HKQuantityTypeIdentifierHeartRate") {
        hrValues.push(val);
      } else if (type === "HKQuantityTypeIdentifierStepCount") {
        stepsByDate[date] = (stepsByDate[date] || 0) + val;
      }
    });

    if (hrValues.length) {
      const recent = hrValues.slice(-50);
      result.avgHr = Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
    }

    const stepDates = Object.keys(stepsByDate).sort();
    if (stepDates.length) {
      const lastDay = stepDates[stepDates.length - 1];
      result.latestStepsDate = lastDay;
      result.latestSteps = Math.round(stepsByDate[lastDay]);
    }

    // Sort workouts newest first, limit to recent 120
    result.workouts.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
    result.workouts = result.workouts.slice(0, 120);
    return result;
  }

  function parseAppleHealthCSV(csvText) {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) throw new Error("This file has no health rows to import.");
    const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim().toLowerCase());
    const findCol = (names) => headers.findIndex((h) => names.some((n) => h.includes(n)));

    const iDate = findCol(["date", "day"]);
    const iSteps = findCol(["step"]);
    const iWeight = findCol(["weight", "body mass"]);
    const iHeight = findCol(["height"]);
    const iRhr = findCol(["resting"]);
    const iHr = findCol(["heart rate", "avg hr", "avghr", "bpm"]);
    const iWorkout = findCol(["workout", "activity", "title"]);
    const iMin = findCol(["minute", "duration"]);

    const result = {
      workouts: [],
      heightCm: null,
      weightKg: null,
      weightDate: null,
      restingHr: null,
      avgHr: null,
      latestSteps: null,
      latestStepsDate: null
    };

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      const dateVal = (iDate >= 0 && cols[iDate]) ? cols[iDate].slice(0, 10) : global.PulseStorage.todayKey();
      const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateVal) ? dateVal : global.PulseStorage.todayKey();

      if (iSteps >= 0 && cols[iSteps]) {
        const s = Math.round(parseFloat(cols[iSteps]));
        if (!isNaN(s) && s > 0) { result.latestSteps = s; result.latestStepsDate = validDate; }
      }
      if (iWeight >= 0 && cols[iWeight]) {
        const w = parseFloat(cols[iWeight]);
        if (!isNaN(w) && w > 20) {
          // Heuristic: > 130 or header contains "lb" -> lb, otherwise check header "kg"
          const isKg = headers[iWeight].includes("kg");
          result.weightKg = isKg ? Math.round(w * 10) / 10 : global.PulseStorage.lbToKg(w);
          result.weightDate = validDate;
        }
      }
      if (iHeight >= 0 && cols[iHeight]) {
        const h = parseFloat(cols[iHeight]);
        if (!isNaN(h) && h > 0) {
          result.heightCm = h < 100 ? Math.round(h * 2.54 * 10) / 10 : Math.round(h * 10) / 10;
        }
      }
      if (iRhr >= 0 && cols[iRhr]) {
        const r = Math.round(parseFloat(cols[iRhr]));
        if (!isNaN(r) && r > 30) result.restingHr = r;
      }
      if (iHr >= 0 && cols[iHr]) {
        const hr = Math.round(parseFloat(cols[iHr]));
        if (!isNaN(hr) && hr > 35) result.avgHr = hr;
      }
      if (iWorkout >= 0 && cols[iWorkout]) {
        const mins = (iMin >= 0 && parseInt(cols[iMin], 10)) || 25;
        result.workouts.push({
          date: validDate,
          timestamp: new Date(validDate + "T12:00:00").toISOString(),
          title: cols[iWorkout],
          category: /run|walk|treadmill|cycle/i.test(cols[iWorkout]) ? "treadmill" : (/yoga|stretch|mobility/i.test(cols[iWorkout]) ? "mobility" : "strength"),
          minutes: Math.max(5, Math.min(240, mins)),
          rpe: 7,
          avgHr: result.avgHr,
          muscles: ["quads", "glutes", "core", "calves"],
          source: "apple_health",
          notes: "Imported from Apple Health CSV"
        });
      }
    }
    return result;
  }

  function parseAppleHealthFile(rawText, fileName) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) throw new Error("The selected Apple Health file is empty.");
    if (trimmed.startsWith("<") || (fileName && fileName.toLowerCase().endsWith(".xml"))) {
      return parseAppleHealthXML(trimmed);
    }
    return parseAppleHealthCSV(trimmed);
  }

  // ---------- 3. YouTube URL Parser & Top-10 Trust Checker ----------
  function extractYouTubeId(rawUrl) {
    const str = String(rawUrl || "").trim();
    if (!str) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    try {
      const u = new URL(str.startsWith("http") ? str : `https://${str}`);
      if (u.hostname.includes("youtu.be")) {
        const seg = u.pathname.replace(/^\/+/, "").split("/")[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
      }
      const v = u.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[1];
    } catch (_) {}
    return null;
  }

  async function lookupTrustedYouTubeVideo(rawUrl) {
    const ytId = extractYouTubeId(rawUrl);
    if (!ytId) {
      throw new Error("Please paste a valid YouTube link (for example: https://www.youtube.com/watch?v=...).");
    }

    let title = "Saved YouTube Workout";
    let creator = "YouTube Coach";
    let authorUrl = "";
    try {
      const resp = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ytId}`)}&format=json`);
      if (resp.ok) {
        const info = await resp.json();
        title = info.title || title;
        creator = info.author_name || creator;
        authorUrl = info.author_url || "";
      }
    } catch (_) {
      // Offline fallback keeps video playable when back online
    }

    const matchedChannel = global.PulseData.matchTrustedChannel(creator, authorUrl);
    const minMatch = title.match(/(\d{1,2})\s*(?:min|minute)/i);
    const minutes = minMatch ? Math.max(5, Math.min(90, parseInt(minMatch[1], 10))) : 20;
    const isRun = /treadmill|run|jog|sprint|walk/i.test(title);
    const isMob = /yoga|stretch|mobility|recover|cool\s*down/i.test(title);
    const category = isRun ? "treadmill" : (isMob ? "mobility" : "strength");

    return {
      id: global.PulseStorage.uid("yt"),
      ytId,
      title,
      creator,
      channelId: matchedChannel ? matchedChannel.id : null,
      trustedTop10: Boolean(matchedChannel),
      category,
      coach: matchedChannel ? matchedChannel.coach : "mix",
      minutes,
      intensity: isMob ? "Low" : "Moderate",
      rpe: isMob ? 3 : 7,
      muscles: isRun
        ? ["quads", "hamstrings", "glutes", "calves", "core"]
        : (isMob ? ["hamstrings", "lowerBack", "glutes", "shoulders"] : ["quads", "glutes", "chest", "lats", "shoulders", "core"]),
      tags: matchedChannel ? ["Top 10 Trusted", "Saved from YouTube"] : ["Custom YouTube Pick"],
      cues: matchedChannel
        ? `Verified Top 10 trusted channel (${matchedChannel.name}) — saved privately to your library.`
        : "Custom YouTube link saved privately on this device."
    };
  }

  global.PulseDevices = {
    bt,
    getBluetoothSnapshot,
    getHeartRateZone,
    connectBluetoothHR,
    disconnectBluetoothHR,
    resetBluetoothSessionStats,
    renderHeartRateSparklineSVG,
    parseAppleHealthFile,
    extractYouTubeId,
    lookupTrustedYouTubeVideo
  };
})(window);
