# PULSE STUDIO — Athlete OS

A standalone, zero-backend, strictly zero-PII HTML/CSS/JS Athlete OS built for GitHub Pages and Home Screen PWA install on iPad landscape, iPhone portrait, and desktop.

## Privacy & Local-First Design
- **Strictly zero PII** in source code, defaults, and repository history.
- **No accounts, no cloud sync, no trackers.** Everything — profiles, optional height & weight, Apple Watch / Health imports, workouts, favorites, and personal bests — is saved privately on this device only.
- **Save a Backup Copy:** Because nothing is sent to a cloud server, clearing browser data or switching devices will erase your local data. Use **Save My Backup Copy (Export Backup JSON)** in **Settings** (or inside **Recovery & Devices**) to keep a safe copy in Apple Files, iCloud Drive, or your computer.

## Key Features
- **Two Profile Modes + 1-Step Onboarding:**
  - **Adult Mode:** Curated inline YouTube workouts and coached treadmill runs up front, with an optional on-tap 3D Form Guide.
  - **Youth Mode:** Interactive 3D-first biomechanical form studio + **Workout Split Mixer** (`Legs / Upper Split` with order swap, `Legs Only`, `Upper Only`, `Full Body Mix`) + youth athletic YouTube drills.
  - **Shared Device Support:** Add, switch, edit, or reset separate local profiles in **Settings**.
- **Top-10 Trusted YouTube Workout Search:**
  - Instant search across 31 verified inline-playable workouts from YouTube's Top 10 trusted fitness channels (`Caroline Girvan`, `Sydney Cummings Houdyshell`, `MadFit`, `Juice & Toya`, `growingannanas`, `TIFF x DAN`, `IBX Running`, `NateBowerFitness`, `CHRIS HERIA`, `Yoga With Adriene`).
  - Direct channel-scoped YouTube search links + paste any YouTube workout link to verify Top-10 channel trust, play inline, and save to your device library.
- **Permission-Based Device Tracking (Apple Watch, iPhone Health & Bluetooth):**
  - Requires explicit user permission before connecting or reading any device data.
  - **Apple Watch & iPhone Health:** Imports real Apple Health `export.xml` or Health `.csv` files (workouts, steps, resting/average heart rate, height, weight) plus a 5-second Quick Apple Watch Check-In.
  - **Live Bluetooth Heart Rate Sensors:** Web Bluetooth heart-rate pairing (Chrome on desktop/Android) with live BPM, Heart Rate Zones 1–5, session average/peak BPM, and sparkline.
- **Height & Weight Body Stats:**
  - Private per-profile Height (`ft / in` or `cm`) and Weight (`lb` or `kg`) with weight check-in history and an optional 1-tap protein goal estimate.
- **Plain-English "How It Works" Guide:**
  - Accessible anytime from the `? Guide` button in the header, sidebar, or `?` help chips on cards — written in clear everyday language for non-technical users.
- **Three Per-Profile Themes & Seasonal Backdrops:**
  - **Glass (Default)** with lightweight CSS/SVG seasonal backdrops (`Auto`, `Winter`, `Spring`, `Summer`, `Fall`) + Battery Saver blur fallback, **Night / Dark** OLED, and **Calm** warm editorial.
- **Athlete OS Modules:**
  - Readiness Score Ring (0–100) + 3-tap check-in, 72-hour Front/Back SVG Muscle Recovery Map, 12-Month Consistency Heatmap, Daily Checklist (auto-resets daily), Protein & Macro Target card, Workout Diary & PR Tracker, and global 1-tap Undo.

## Versioning & Release Rule
- Single source of truth: `APP_VERSION` and `LAST_BUILD_AT` at the top of `js/app.js` (rendered in the top-right header badge).
- **On every commit/update to the app:** bump the patch version (`v1.0.1` → `v1.0.2` → `v1.0.3`, etc.) and update `LAST_BUILD_AT` with the current build date and time in ET.

## Running Locally
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.
