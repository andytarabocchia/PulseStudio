/* ==========================================================================
   PULSE STUDIO — Top 10 Trusted YouTube Channels, Verified Workouts & Anatomy
   Strictly zero PII. Every YouTube ID and @handle is oEmbed-verified.
   ========================================================================== */

(function (global) {
  "use strict";

  const TOP_10_CHANNELS = [
    {
      id: "caroline-girvan",
      rank: 1,
      name: "Caroline Girvan",
      handle: "@CarolineGirvan",
      url: "https://www.youtube.com/@CarolineGirvan",
      focus: "Dumbbell Strength & Muscle",
      coach: "female",
      category: "strength"
    },
    {
      id: "sydney-cummings",
      rank: 2,
      name: "Sydney Cummings Houdyshell",
      handle: "@sydneycummingshoudyshell",
      url: "https://www.youtube.com/@sydneycummingshoudyshell",
      focus: "Daily Strength & Mobility",
      coach: "female",
      category: "strength"
    },
    {
      id: "madfit",
      rank: 3,
      name: "MadFit",
      handle: "@MadFit",
      url: "https://www.youtube.com/@MadFit",
      focus: "Home & Low-Impact Sculpt",
      coach: "female",
      category: "strength"
    },
    {
      id: "juice-and-toya",
      rank: 4,
      name: "Juice & Toya",
      handle: "@JuiceandToya",
      url: "https://www.youtube.com/@JuiceandToya",
      focus: "Dual-Coach Strength & HIIT",
      coach: "mix",
      category: "strength"
    },
    {
      id: "growingannanas",
      rank: 5,
      name: "growingannanas",
      handle: "@growingannanas",
      url: "https://www.youtube.com/@growingannanas",
      focus: "High-Energy HIIT & Weights",
      coach: "female",
      category: "strength"
    },
    {
      id: "tiff-x-dan",
      rank: 6,
      name: "TIFF x DAN",
      handle: "@TIFFxDAN",
      url: "https://www.youtube.com/@TIFFxDAN",
      focus: "Heavy Home Dumbbells",
      coach: "mix",
      category: "strength"
    },
    {
      id: "ibx-running",
      rank: 7,
      name: "IBX Running",
      handle: "@IBXRunning",
      url: "https://www.youtube.com/@IBXRunning",
      focus: "Coached Treadmill Runs",
      coach: "female",
      category: "treadmill"
    },
    {
      id: "nate-bower",
      rank: 8,
      name: "NateBowerFitness",
      handle: "@natebowerfitness",
      url: "https://www.youtube.com/@natebowerfitness",
      focus: "Treadmill & Bootcamp",
      coach: "male",
      category: "treadmill"
    },
    {
      id: "chris-heria",
      rank: 9,
      name: "CHRIS HERIA",
      handle: "@CHRISHERIA",
      url: "https://www.youtube.com/@CHRISHERIA",
      focus: "Athletic Bodyweight & Core",
      coach: "male",
      category: "strength"
    },
    {
      id: "yoga-with-adriene",
      rank: 10,
      name: "Yoga With Adriene",
      handle: "@yogawithadriene",
      url: "https://www.youtube.com/@yogawithadriene",
      focus: "Yoga, Stretch & Recovery",
      coach: "female",
      category: "mobility"
    }
  ];

  const MUSCLES = {
    chest:      { id: "chest",      label: "Chest",       side: "front", tip: "Gentle doorway chest stretch or light shoulder rolls." },
    shoulders:  { id: "shoulders",  label: "Shoulders",   side: "front", tip: "Easy arm circles and upper-back twists." },
    biceps:     { id: "biceps",     label: "Biceps",      side: "front", tip: "Light arm stretch against a wall and easy movement." },
    core:       { id: "core",       label: "Core",        side: "front", tip: "Cat-cow stretches and slow belly breathing." },
    quads:      { id: "quads",      label: "Quads",       side: "front", tip: "Kneeling thigh stretch and a light recovery walk." },
    calves:     { id: "calves",     label: "Calves",      side: "both",  tip: "Wall calf stretch with straight and bent knee." },
    traps:      { id: "traps",      label: "Upper Back",  side: "back",  tip: "Gentle neck tilts and shoulder-blade squeezes." },
    lats:       { id: "lats",       label: "Lats",        side: "back",  tip: "Child's pose reaching side-to-side to open your back." },
    triceps:    { id: "triceps",    label: "Triceps",     side: "back",  tip: "Overhead arm stretch and easy shoulder mobility." },
    lowerBack:  { id: "lowerBack",  label: "Lower Back",  side: "back",  tip: "Knees-to-chest floor hug and gentle hip twists." },
    glutes:     { id: "glutes",     label: "Glutes",      side: "back",  tip: "Seated figure-4 hip stretch for 60 seconds per side." },
    hamstrings: { id: "hamstrings", label: "Hamstrings",  side: "back",  tip: "Easy forward fold or lying leg stretch." }
  };

  const WORKOUTS = [
    // --- Top 10 Trusted: Coached Treadmill Running ---
    {
      id: "tm-hiit-20",
      audience: "adult",
      ytId: "A7ubD5MQ-eI",
      title: "20-Min Treadmill HIIT — 3 Intense Blocks",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      coach: "female",
      minutes: 20,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "hamstrings", "glutes", "calves", "core"],
      tags: ["Coached Run", "HIIT Intervals", "Treadmill"],
      cues: "3 coached interval blocks alternating fast surges and easy jogging recoveries."
    },
    {
      id: "tm-speed-20",
      audience: "adult",
      ytId: "4YPJM9HsEcA",
      title: "20-Min Treadmill Speed Intervals",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      coach: "female",
      minutes: 20,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "calves", "glutes", "hamstrings"],
      tags: ["Coached Run", "Speed Play", "Cardio"],
      cues: "Crisp speed pushes with live pacing cues to sharpen turnover and cardio punch."
    },
    {
      id: "tm-tempo-30",
      audience: "adult",
      ytId: "RXr20yiDRcQ",
      title: "30-Min Tempo Interval Treadmill Run",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "hamstrings", "calves", "glutes", "core"],
      tags: ["Coached Run", "Tempo", "Endurance"],
      cues: "Steady challenging pace blocks to build running stamina and rhythm."
    },
    {
      id: "tm-prog-30",
      audience: "adult",
      ytId: "t2vJQUhOsW0",
      title: "30-Min Progression Treadmill Intervals",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "hamstrings", "calves", "glutes"],
      tags: ["Coached Run", "Progression", "Endurance"],
      cues: "Gradual pace climb block by block — finish faster than you start."
    },
    {
      id: "tm-male-20",
      audience: "adult",
      ytId: "drgux_N_bZs",
      title: "20-Min Coached Treadmill Intervals",
      creator: "NateBowerFitness",
      channelId: "nate-bower",
      trustedTop10: true,
      category: "treadmill",
      coach: "male",
      minutes: 20,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "calves", "hamstrings", "glutes"],
      tags: ["Coached Run", "Beginner Friendly", "Intervals"],
      cues: "Structured build-up rounds with live speed cues and a strong final minute push."
    },
    {
      id: "tm-male-30-circuit",
      audience: "adult",
      ytId: "nXiVCOoJjSM",
      title: "30-Min Treadmill Run + Bodyweight Circuit",
      creator: "NateBowerFitness",
      channelId: "nate-bower",
      trustedTop10: true,
      category: "treadmill",
      coach: "male",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "calves", "core", "chest", "shoulders"],
      tags: ["Coached Run", "Bootcamp", "Hybrid"],
      cues: "Peloton-style bootcamp alternating treadmill intervals with floor conditioning."
    },
    {
      id: "tm-rpe-30",
      audience: "adult",
      ytId: "eqCnXG11o2M",
      title: "30-Min Follow-Along Speed Intervals (By Feel)",
      creator: "The Run Experience",
      channelId: null,
      trustedTop10: false,
      category: "treadmill",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "hamstrings", "calves", "glutes"],
      tags: ["Coached Run", "Effort Guided"],
      cues: "Effort-based 1–10 coaching cues so any treadmill speed range feels comfortable."
    },
    {
      id: "tm-male-gtn-30",
      audience: "adult",
      ytId: "P56kDH-vM3Q",
      title: "30-Min Interval Speed Treadmill Session",
      creator: "Global Triathlon Network",
      channelId: null,
      trustedTop10: false,
      category: "treadmill",
      coach: "male",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "hamstrings", "calves", "glutes", "core"],
      tags: ["Coached Run", "Speed & Cadence"],
      cues: "Structured speed and cadence intervals with clear recovery windows."
    },

    // --- Top 10 Trusted: Strength, HIIT & Apartment-Friendly ---
    {
      id: "str-mix-td-30",
      audience: "adult",
      ytId: "pJ213CrQzJQ",
      title: "30-Min Full Body Dumbbell Strength + Power",
      creator: "TIFF x DAN",
      channelId: "tiff-x-dan",
      trustedTop10: true,
      category: "strength",
      coach: "mix",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "hamstrings", "chest", "lats", "shoulders", "core"],
      tags: ["Dumbbells", "Full Body", "Dual Coach"],
      cues: "Classic compound dumbbell lifts (squats, rows, RDLs, presses) with dual scaling."
    },
    {
      id: "str-mix-td-home30",
      audience: "adult",
      ytId: "oo3wfViHzq8",
      title: "30-Min At-Home Full Body Dumbbell Strength",
      creator: "TIFF x DAN",
      channelId: "tiff-x-dan",
      trustedTop10: true,
      category: "strength",
      coach: "mix",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders", "core"],
      tags: ["Dumbbells", "At Home", "Strength"],
      cues: "Balanced full-body lifting circuit designed for a single pair of home dumbbells."
    },
    {
      id: "str-f-cg-mighty",
      audience: "adult",
      ytId: "ScInpT_5dIQ",
      title: "30-Min Mighty Full Body Dumbbell Strength",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "hamstrings", "chest", "lats", "shoulders"],
      tags: ["Dumbbells", "Muscle Building"],
      cues: "Controlled tempo compound lifts with clear on-screen timers and zero fluff."
    },
    {
      id: "str-f-cg-epic",
      audience: "adult",
      ytId: "nKzZLE6s1cs",
      title: "30-Min Beginner-Friendly Full Body Dumbbells",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "glutes", "chest", "lats", "core"],
      tags: ["Dumbbells", "Beginner Friendly", "Full Body"],
      cues: "Balanced work-to-rest intervals hitting every major muscle group safely."
    },
    {
      id: "str-f-sc-mob30",
      audience: "adult",
      ytId: "XnkZkRkRysg",
      title: "30-Min Full Body Dumbbell Workout & Mobility",
      creator: "Sydney Cummings Houdyshell",
      channelId: "sydney-cummings",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "glutes", "hamstrings", "lats", "shoulders", "core"],
      tags: ["Dumbbells", "Strength + Stretch"],
      cues: "Structured strength rounds paired with mobility work for balanced movement."
    },
    {
      id: "str-f-sc-comp30",
      audience: "adult",
      ytId: "m8sXtp8GFs0",
      title: "30-Min Complete Full Body Dumbbell Workout",
      creator: "Sydney Cummings Houdyshell",
      channelId: "sydney-cummings",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders", "biceps", "triceps"],
      tags: ["Dumbbells", "Full Body", "Coached"],
      cues: "Encouraging real-time coaching focusing on smooth lowering and strong form."
    },
    {
      id: "str-f-sc-floor30",
      audience: "adult",
      ytId: "oH7DesG3cok",
      title: "30-Min Total Body Strength on the Floor",
      creator: "Sydney Cummings Houdyshell",
      channelId: "sydney-cummings",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["glutes", "core", "chest", "triceps", "shoulders", "hamstrings"],
      tags: ["Low Impact", "Mat Strength", "Dumbbells"],
      cues: "Joint-friendly mat strength session — zero standing impact, all muscle work."
    },
    {
      id: "str-f-madfit-db20",
      audience: "adult",
      ytId: "GFvJ9HrUeEE",
      title: "20-Min Full Body Strength (Small-Space Friendly)",
      creator: "MadFit",
      channelId: "madfit",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 20,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["quads", "glutes", "shoulders", "chest", "core"],
      tags: ["No Jumping", "Small Space", "Dumbbells"],
      cues: "Quiet, apartment-friendly dumbbell strength workout with zero jumping."
    },
    {
      id: "str-f-madfit-bw20",
      audience: "all",
      ytId: "u4XXxbULc84",
      title: "20-Min No-Equipment Full Body (No Jumping)",
      creator: "MadFit",
      channelId: "madfit",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 20,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["quads", "glutes", "core", "chest", "shoulders"],
      tags: ["No Equipment", "No Jumping", "Beginner Friendly"],
      cues: "Controlled bodyweight toning you can do anywhere with zero gear or noise."
    },
    {
      id: "str-f-ga-30",
      audience: "adult",
      ytId: "8zL2a7CttSA",
      title: "30-Min No-Repeat Full Body Weights",
      creator: "growingannanas",
      channelId: "growingannanas",
      trustedTop10: true,
      category: "strength",
      coach: "female",
      minutes: 30,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "shoulders", "core", "chest"],
      tags: ["Dumbbells", "No Repeat", "HIIT"],
      cues: "Upbeat 50s work / 10s rest athletic dumbbell flow with zero repeated exercises."
    },
    {
      id: "str-mix-jt-upper",
      audience: "adult",
      ytId: "RPbscYct3I4",
      title: "20-Min Upper Body Strength & Muscle",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "strength",
      coach: "mix",
      minutes: 20,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["chest", "shoulders", "lats", "traps", "biceps", "triceps"],
      tags: ["Upper Body", "Dumbbells", "Dual Coach"],
      cues: "Clean upper-body dumbbell split with live beginner & advanced options."
    },
    {
      id: "str-mix-jt-lower",
      audience: "adult",
      ytId: "fbJL4_ccF9Q",
      title: "20-Min Lower Body Dumbbell Power",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "strength",
      coach: "mix",
      minutes: 20,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "hamstrings", "calves", "core"],
      tags: ["Lower Body", "Legs", "Dual Coach"],
      cues: "Squats, lunges, hinges, and glute power with built-in pacing modifications."
    },
    {
      id: "str-m-ch-full",
      audience: "adult",
      ytId: "3YL8Tfr73rE",
      title: "20-Min Complete Full Body Conditioning",
      creator: "CHRIS HERIA",
      channelId: "chris-heria",
      trustedTop10: true,
      category: "strength",
      coach: "male",
      minutes: 20,
      intensity: "High",
      rpe: 8,
      muscles: ["chest", "core", "quads", "shoulders", "triceps", "lats"],
      tags: ["Athletic", "Bodyweight", "Full Body"],
      cues: "Fast-paced athletic strength and core conditioning follow-along."
    },
    {
      id: "str-m-fw-upper",
      audience: "adult",
      ytId: "N3xw0NyqWhg",
      title: "20-Min Upper Body Dumbbell Sculpt",
      creator: "Fraser Wilson",
      channelId: null,
      trustedTop10: false,
      category: "strength",
      coach: "male",
      minutes: 20,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["chest", "shoulders", "lats", "biceps", "triceps", "traps"],
      tags: ["Upper Body", "Dumbbells"],
      cues: "Focused push/pull upper split covering presses, rows, raises, and arms."
    },

    // --- Top 10 Trusted: Yoga, Stretching & Recovery ---
    {
      id: "mob-f-ywa-20",
      audience: "all",
      ytId: "AF9d2Icl4fA",
      title: "20-Min Full Body Yoga Stretch & Unwind",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      coach: "female",
      minutes: 20,
      intensity: "Low",
      rpe: 2,
      muscles: ["hamstrings", "lowerBack", "glutes", "shoulders", "traps"],
      tags: ["Yoga", "Stretch", "Recovery"],
      cues: "Gentle head-to-toe stretch ideal for soothing tight muscles and easing stiffness."
    },
    {
      id: "mob-f-ywa-run18",
      audience: "all",
      ytId: "nzCMptGGZt8",
      title: "18-Min Yoga For Runners Cool-Down",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      coach: "female",
      minutes: 18,
      intensity: "Low",
      rpe: 2,
      muscles: ["calves", "hamstrings", "quads", "glutes", "lowerBack"],
      tags: ["Runners Cool-Down", "Hips & Legs", "Yoga"],
      cues: "Targeted leg and hip opening cool-down after running or lower-body strength."
    },
    {
      id: "mob-f-ywa-6",
      audience: "all",
      ytId: "ssk1aBO84Lo",
      title: "6-Min Quick Post-Workout Yoga Reset",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      coach: "female",
      minutes: 6,
      intensity: "Low",
      rpe: 2,
      muscles: ["hamstrings", "lowerBack", "shoulders", "core"],
      tags: ["Quick Cool-Down", "Post-Workout"],
      cues: "Short 6-minute breath and stretch sequence when you are short on time."
    },
    {
      id: "mob-f-cf-15",
      audience: "all",
      ytId: "Irt5svMNK3Y",
      title: "15-Min Yoga for Athletes — Mobility & Recovery",
      creator: "Charlie Follows",
      channelId: null,
      trustedTop10: false,
      category: "mobility",
      coach: "female",
      minutes: 15,
      intensity: "Low",
      rpe: 3,
      muscles: ["hamstrings", "glutes", "lowerBack", "shoulders"],
      tags: ["Mobility", "Active Recovery"],
      cues: "Joint-friendly athletic mobility sequence restoring hip, spine, and shoulder range."
    },
    {
      id: "mob-m-sv-15",
      audience: "all",
      ytId: "64kAzpLT7kc",
      title: "15-Min Stretch for Sore Muscles & Recovery",
      creator: "Sean Vigue Fitness",
      channelId: null,
      trustedTop10: false,
      category: "mobility",
      coach: "male",
      minutes: 15,
      intensity: "Low",
      rpe: 3,
      muscles: ["lowerBack", "hamstrings", "quads", "traps", "calves"],
      tags: ["Recovery", "Post-Session"],
      cues: "Decompression flow targeting stiff hips, lower back, hamstrings, and shoulders."
    },
    {
      id: "mob-f-gs-15",
      audience: "all",
      ytId: "Fac8cOsCvF8",
      title: "15-Min Runners Full Body Stretch & Reset",
      creator: "Yoga Seeds with Giorgia",
      channelId: null,
      trustedTop10: false,
      category: "mobility",
      coach: "female",
      minutes: 15,
      intensity: "Low",
      rpe: 3,
      muscles: ["calves", "hamstrings", "quads", "glutes", "lowerBack"],
      tags: ["Runners Recovery", "Lower Body"],
      cues: "Deep lower-body flush ideal right after coached treadmill interval sessions."
    },

    // --- Youth Athletic Development (Bodyweight, Speed & Agility) ---
    {
      id: "youth-ben-15",
      audience: "youth",
      ytId: "HzkFa5cKMoI",
      title: "15-Min Young Athlete Speed, Strength & Fitness",
      creator: "Ben Hale",
      channelId: null,
      trustedTop10: false,
      category: "youth",
      coach: "male",
      minutes: 15,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["quads", "glutes", "calves", "core", "shoulders"],
      tags: ["Youth Athletic", "Bodyweight"],
      cues: "Joint-safe bodyweight strength, footwork rhythm, and athletic control."
    },
    {
      id: "youth-agility-15",
      audience: "youth",
      ytId: "HxNazqnP00w",
      title: "15-Min Agility & Motor Skills Footwork",
      creator: "Little Sports",
      channelId: null,
      trustedTop10: false,
      category: "youth",
      coach: "mix",
      minutes: 15,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["calves", "quads", "glutes", "core"],
      tags: ["Youth Agility", "Footwork"],
      cues: "Quick-feet coordination, lateral balance, and crisp change-of-direction drills."
    },
    {
      id: "youth-sports-15",
      audience: "youth",
      ytId: "vx0oQE_lAIo",
      title: "15-Min Sports & Agility Cardio Circuit",
      creator: "Sunny Health & Fitness",
      channelId: null,
      trustedTop10: false,
      category: "youth",
      coach: "female",
      minutes: 15,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["quads", "glutes", "calves", "core", "chest"],
      tags: ["Youth Sports", "Conditioning"],
      cues: "Multi-directional athletic hops, athletic stance control, and core stability."
    },

    // --- Additional Verified Multi-Duration & Specialty Workouts (oEmbed Verified) ---
    {
      id: "tm-ibx-10-shred",
      audience: "adult",
      ytId: "rjPqkRZ_vdo",
      title: "10-Min Treadmill HIIT Calorie Shred",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 10,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "hamstrings", "glutes", "calves", "core"],
      tags: ["Treadmill Run", "10 Min", "HIIT Intervals"],
      cues: "Fast 10-minute coached sprint and recovery pushes with an energizing final kick."
    },
    {
      id: "tm-ibx-10-little",
      audience: "adult",
      ytId: "9RBKaZNrHVQ",
      title: "10-Min Little HIIT Treadmill Run",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 10,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "calves", "glutes", "hamstrings"],
      tags: ["Treadmill Run", "10 Min", "Quick Push"],
      cues: "Short push-pace bursts paired with brisk walk/jog recoveries for busy days."
    },
    {
      id: "tm-erin-10-hiit",
      audience: "adult",
      ytId: "EjRkhu4kMVY",
      title: "10-Min Treadmill HIIT Run (Fast Intervals + Big Finish)",
      creator: "Move with Erin",
      channelId: null,
      trustedTop10: false,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 10,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "calves", "glutes", "hamstrings"],
      tags: ["Treadmill Run", "10 Min", "Intervals"],
      cues: "Quick warm-up jog into punchy speed surges and an all-out closing sprint."
    },
    {
      id: "tm-ibx-15-prog",
      audience: "adult",
      ytId: "WCi-bm3tCzU",
      title: "15-Min Progressive Treadmill Run",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 15,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "hamstrings", "calves", "glutes"],
      tags: ["Treadmill Run", "15 Min", "Progression"],
      cues: "Gradually build speed each block from easy jog to strong threshold finish."
    },
    {
      id: "tm-ibx-15-int",
      audience: "adult",
      ytId: "NP2do0UZKYA",
      title: "15-Min Interval Treadmill Run (60s On / 30s Off)",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 15,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "hamstrings", "calves", "glutes", "core"],
      tags: ["Treadmill Run", "15 Min", "Intervals"],
      cues: "Classic 60-second run efforts with 30-second active jog recoveries."
    },
    {
      id: "box-nate-15",
      audience: "adult",
      ytId: "xy4TsszEKIU",
      title: "15-Min Boxing Workout — Round 1",
      creator: "NateBowerFitness",
      channelId: "nate-bower",
      trustedTop10: true,
      category: "boxing",
      workoutType: "boxing",
      coach: "male",
      minutes: 15,
      intensity: "High",
      rpe: 8,
      muscles: ["shoulders", "core", "chest", "triceps", "calves"],
      tags: ["Boxing", "15 Min", "Combos"],
      cues: "Crisp jab-cross-hook combinations with active boxing footwork rounds."
    },
    {
      id: "box-nate-20",
      audience: "adult",
      ytId: "KCIIwmX_0_A",
      title: "20-Min Standing Shadow Boxing & Conditioning",
      creator: "NateBowerFitness",
      channelId: "nate-bower",
      trustedTop10: true,
      category: "boxing",
      workoutType: "boxing",
      coach: "male",
      minutes: 20,
      intensity: "High",
      rpe: 8,
      muscles: ["shoulders", "core", "quads", "calves", "triceps"],
      tags: ["Boxing", "20 Min", "No Equipment"],
      cues: "All-standing shadow boxing combos mixed with defensive slips and athletic conditioning."
    },
    {
      id: "box-nate-30",
      audience: "all",
      ytId: "66vv6WeAPyM",
      title: "30-Min Low-Impact Boxing Workout (All Levels)",
      creator: "NateBowerFitness",
      channelId: "nate-bower",
      trustedTop10: true,
      category: "boxing",
      workoutType: "boxing",
      coach: "male",
      minutes: 30,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["shoulders", "core", "lats", "quads", "calves"],
      tags: ["Boxing", "30 Min", "Low Impact"],
      cues: "Accessible rhythm boxing rounds with controlled footwork and zero jumping."
    },
    {
      id: "core-madfit-10",
      audience: "all",
      ytId: "PZrYZfe5WbY",
      title: "10-Min Daily Abs & Total Core Routine",
      creator: "MadFit",
      channelId: "madfit",
      trustedTop10: true,
      category: "core",
      workoutType: "core",
      coach: "female",
      minutes: 10,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["core", "lowerBack", "shoulders"],
      tags: ["Core", "10 Min", "No Equipment"],
      cues: "Focused 10-minute floor core circuit hitting upper abs, lower abs, and obliques."
    },
    {
      id: "hiit-jt-15-tempo",
      audience: "adult",
      ytId: "XSvialMWZQo",
      title: "15-Min Tempo HIIT (No Equipment, No Repeat)",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "hiit",
      workoutType: "hiit",
      coach: "mix",
      minutes: 15,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "core", "shoulders", "calves"],
      tags: ["HIIT", "15 Min", "Dual Coach"],
      cues: "Upbeat no-repeat bodyweight HIIT with live high- and low-impact coach scaling."
    },
    {
      id: "hiit-jt-15-low",
      audience: "all",
      ytId: "Z3R67XS1swE",
      title: "15-Min Low-Impact Strength × HIIT (No Equipment)",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "hiit",
      workoutType: "hiit",
      coach: "mix",
      minutes: 15,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "glutes", "core", "chest", "shoulders"],
      tags: ["HIIT", "15 Min", "Low Impact"],
      cues: "Joint-friendly bodyweight intervals blending steady strength and cardio bursts."
    },
    {
      id: "hiit-ga-15-sweat",
      audience: "adult",
      ytId: "_3hoz1zATys",
      title: "15-Min Sweaty No-Repeat HIIT Cardio",
      creator: "growingannanas",
      channelId: "growingannanas",
      trustedTop10: true,
      category: "hiit",
      workoutType: "hiit",
      coach: "female",
      minutes: 15,
      intensity: "High",
      rpe: 9,
      muscles: ["quads", "glutes", "calves", "core", "shoulders"],
      tags: ["HIIT", "15 Min", "No Repeat"],
      cues: "High-tempo non-stop bodyweight cardio circuit with on-screen work/rest timer."
    },
    {
      id: "str-cg-45-upper",
      audience: "adult",
      ytId: "lVwWngzU498",
      title: "45-Min Upper Body Dumbbells & Bodyweight (EPIC II)",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "female",
      minutes: 45,
      intensity: "High",
      rpe: 8,
      muscles: ["chest", "lats", "shoulders", "biceps", "triceps", "traps"],
      tags: ["Strength", "45 Min", "Upper Body"],
      cues: "Comprehensive 45-minute dumbbell and bodyweight upper-body push/pull session."
    },
    {
      id: "str-cg-45-legs",
      audience: "adult",
      ytId: "DENm10PI8Xc",
      title: "45-Min Dumbbell Leg & Glute Strength",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "female",
      minutes: 45,
      intensity: "High",
      rpe: 9,
      muscles: ["quads", "glutes", "hamstrings", "calves", "core"],
      tags: ["Strength", "45 Min", "Lower Body"],
      cues: "Deep lower-body dumbbell session targeting squats, hinges, lunges, and glutes."
    },
    {
      id: "mob-ywa-5-morning",
      audience: "all",
      ytId: "4C-gxOE0j7s",
      title: "5-Min Morning Yoga Quickie",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      workoutType: "mobility",
      coach: "female",
      minutes: 5,
      intensity: "Low",
      rpe: 2,
      muscles: ["lowerBack", "shoulders", "hamstrings", "core"],
      tags: ["Mobility/Yoga", "5 Min", "Quick Reset"],
      cues: "Crisp 5-minute breath and spine opener to wake up stiff joints."
    },
    {
      id: "mob-thuy-10-stretch",
      audience: "all",
      ytId: "zQxsu1MszS4",
      title: "10-Min Morning Yoga Stretch & Release",
      creator: "Thuy Yoga",
      channelId: null,
      trustedTop10: false,
      category: "mobility",
      workoutType: "mobility",
      coach: "female",
      minutes: 10,
      intensity: "Low",
      rpe: 2,
      muscles: ["hamstrings", "lowerBack", "shoulders", "glutes"],
      tags: ["Mobility/Yoga", "10 Min", "Full Body Stretch"],
      cues: "Gentle 10-minute head-to-toe stretch relieving morning or post-session tightness."
    },
    {
      id: "mob-jt-5-warmup",
      audience: "all",
      ytId: "3qyWpJ34dWw",
      title: "5-Min Full Body Dynamic Warm-Up Stretch",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "mobility",
      workoutType: "mobility",
      coach: "mix",
      minutes: 5,
      intensity: "Low",
      rpe: 3,
      muscles: ["shoulders", "quads", "hamstrings", "glutes", "core"],
      tags: ["Mobility/Yoga", "5 Min", "Warm-Up"],
      cues: "Quick 5-minute standing dynamic mobility prep for any run or strength session.",
      exercises: ["Arm circles & shoulder openers", "Torso twists & hip circles", "Dynamic hamstring scoops & quad pulls", "Bodyweight squat-to-reach prep"],
      breakdown: { warmup: "30s easy march & deep breaths", main: "4-minute full-body dynamic joint warm-up", cooldown: "30s tall posture check" }
    },
    {
      id: "str-madfit-10-db",
      audience: "adult",
      ytId: "xw5vhTRZ0XM",
      title: "10-Min Full Body Dumbbell At-Home Strength",
      creator: "MadFit",
      channelId: "madfit",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "female",
      minutes: 10,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "glutes", "shoulders", "lats", "core"],
      tags: ["Strength", "10 Min", "Dumbbells"],
      cues: "Fast 10-minute full-body dumbbell circuit targeting legs, upper body, and core.",
      exercises: ["Dumbbell goblet squats & squat-to-press", "Bent-over dumbbell back rows", "Alternating reverse lunges with curls", "Weighted core finisher"],
      breakdown: { warmup: "60s light shoulder rolls & bodyweight squats", main: "8-minute continuous full-body dumbbell strength rounds", cooldown: "60s quick standing stretch" }
    },
    {
      id: "str-dan-10-db",
      audience: "adult",
      ytId: "IjwwSZ9eW_k",
      title: "10-Min Full Body Dumbbell Express",
      creator: "TIFF x DAN",
      channelId: "tiff-x-dan",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "male",
      minutes: 10,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders"],
      tags: ["Strength", "10 Min", "Dumbbells"],
      cues: "Compact high-efficiency compound dumbbell lift hitting every major muscle group.",
      exercises: ["Dumbbell front squats & RDLs", "Renegade / bent-over rows", "Standing overhead dumbbell presses", "Floor press & push-up burnout"],
      breakdown: { warmup: "60s dynamic arm & hip primer", main: "8-minute compound dumbbell circuit with crisp pacing", cooldown: "60s upper & lower stretch" }
    },
    {
      id: "hiit-jt-10-low",
      audience: "all",
      ytId: "kwEx3l998Ps",
      title: "10-Min Low-Impact Full Body HIIT (No Jumping)",
      creator: "Juice & Toya",
      channelId: "juice-and-toya",
      trustedTop10: true,
      category: "hiit",
      workoutType: "hiit",
      coach: "mix",
      minutes: 10,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "glutes", "core", "shoulders", "calves"],
      tags: ["HIIT", "10 Min", "Low Impact"],
      cues: "Quick daily no-excuse cardio HIIT with zero jumping and dual-coach scaling.",
      exercises: ["Fast step-jacks & squat-to-reach drives", "Alternating reverse lunge knee drives", "Walkout inchworms & controlled push-ups", "Standing cross-body oblique crunches"],
      breakdown: { warmup: "60s brisk march & arm swings", main: "8-minute zero-jumping full-body HIIT intervals", cooldown: "60s recovery breath & stretch" }
    },
    {
      id: "core-cg-15-abs",
      audience: "adult",
      ytId: "cS-bIr-6hQM",
      title: "15-Min Rock Hard Abs & Deep Core",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "core",
      workoutType: "core",
      coach: "female",
      minutes: 15,
      intensity: "High",
      rpe: 8,
      muscles: ["core", "lowerBack", "shoulders"],
      tags: ["Core", "15 Min", "No Equipment"],
      cues: "Continuous 45-second intervals targeting deep core control and stability on a mat.",
      exercises: ["Slow hollow holds & dead bug extensions", "Straight-leg lowers & toe touches", "Side plank hip dips & oblique crunches", "Forearm plank & bear crawl stability finisher"],
      breakdown: { warmup: "60s rib-brace breathing & pelvic tilts", main: "13-minute non-stop 45s mat core intervals", cooldown: "60s cobra stretch & child's pose" }
    },
    {
      id: "core-madfit-15-total",
      audience: "all",
      ytId: "Cnmy08JgakM",
      title: "15-Min Total Core & Abs (No Repeat)",
      creator: "MadFit",
      channelId: "madfit",
      trustedTop10: true,
      category: "core",
      workoutType: "core",
      coach: "female",
      minutes: 15,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["core", "lowerBack"],
      tags: ["Core", "15 Min", "No Equipment"],
      cues: "No-repeat mat ab session hitting upper abs, lower abs, and obliques evenly.",
      exercises: ["Heel taps & slow bicycle crunches", "Reverse crunches & flutter kicks", "Russian twists & side plank holds", "Forearm plank & mountain climbers"],
      breakdown: { warmup: "60s cat-cow & core activation", main: "13-minute no-repeat floor core circuit", cooldown: "60s supine twist & stretch" }
    },
    {
      id: "core-td-15-weights",
      audience: "adult",
      ytId: "NtUr7SQGm6M",
      title: "15-Min Strong Core Abs With Weights",
      creator: "TIFF x DAN",
      channelId: "tiff-x-dan",
      trustedTop10: true,
      category: "core",
      workoutType: "core",
      coach: "mix",
      minutes: 15,
      intensity: "High",
      rpe: 8,
      muscles: ["core", "shoulders", "lowerBack"],
      tags: ["Core", "15 Min", "Dumbbells"],
      cues: "Weighted dumbbell ab routine building strong anti-rotation and trunk strength.",
      exercises: ["Weighted sit-ups & overhead hollow holds", "Dumbbell Russian twists & woodchops", "Weighted dead bugs & leg lowers", "Plank dumbbell pull-throughs"],
      breakdown: { warmup: "60s light spine prep", main: "13-minute weighted dumbbell core strength circuits", cooldown: "60s abdominal & hip flexor stretch" }
    },
    {
      id: "mob-ywa-30-back",
      audience: "all",
      ytId: "2xF_teT2_V0",
      title: "30-Min Yoga For Low Back & Hamstrings",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      workoutType: "mobility",
      coach: "female",
      minutes: 30,
      intensity: "Low",
      rpe: 2,
      muscles: ["lowerBack", "hamstrings", "glutes", "calves"],
      tags: ["Mobility/Yoga", "30 Min", "Recovery"],
      cues: "Gentle floor-based yoga targeting tight hamstrings, hips, and lower back relief.",
      exercises: ["Seated breath & gentle spinal folds", "Cat-cow & thread-the-needle decompression", "Half-splits & reclined hamstring stretches", "Supine figure-4 & final relaxation"],
      breakdown: { warmup: "4-min grounding breath & neck/shoulder release", main: "22-minute deep floor hamstring & lower-back release", cooldown: "4-min restful savasana" }
    },
    {
      id: "tm-ibx-45-speed",
      audience: "adult",
      ytId: "PPPNvHKnRwI",
      title: "45-Min Speed & Endurance Treadmill Intervals",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 45,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "hamstrings", "glutes", "calves", "core"],
      tags: ["Treadmill Run", "45 Min", "Speed & Endurance"],
      cues: "Long-format coached treadmill session blending speed surges with aerobic endurance blocks.",
      exercises: ["6-min progressive warm-up jog", "Block 1: Rolling 2-min endurance pace climbs", "Block 2: Fast 60s speed intervals / 60s jog", "Block 3: Threshold finish + 4-min cool-down walk"],
      breakdown: { warmup: "6-min gradual base pace warm-up", main: "35-minute coached speed and endurance interval blocks", cooldown: "4-min easy deceleration walk" }
    },
    {
      id: "tm-ibx-45-tempo",
      audience: "adult",
      ytId: "m3qpVdtLesE",
      title: "45-Min Tempo Run Treadmill Intervals",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 45,
      intensity: "Moderate",
      rpe: 7,
      muscles: ["quads", "hamstrings", "glutes", "calves"],
      tags: ["Treadmill Run", "45 Min", "Tempo"],
      cues: "Sustained tempo interval blocks coached to sharpen running efficiency and rhythm.",
      exercises: ["6-min easy aerobic warm-up", "3 long tempo blocks (6–8 min steady push)", "2-min active jog recoveries between blocks", "Final pace surge + 4-min cool-down walk"],
      breakdown: { warmup: "6-min easy jog build", main: "35-minute structured threshold tempo intervals", cooldown: "4-min recovery walk" }
    },
    {
      id: "mob-ywa-45-deep",
      audience: "all",
      ytId: "GLy2rYHwUqY",
      title: "45-Min Total Body Deep Stretch Yoga",
      creator: "Yoga With Adriene",
      channelId: "yoga-with-adriene",
      trustedTop10: true,
      category: "mobility",
      workoutType: "mobility",
      coach: "female",
      minutes: 45,
      intensity: "Low",
      rpe: 2,
      muscles: ["hamstrings", "glutes", "lowerBack", "shoulders", "quads"],
      tags: ["Mobility/Yoga", "45 Min", "Deep Stretch"],
      cues: "Restorative 45-minute full-body stretch releasing deep tension in legs, hips, and back.",
      exercises: ["Slow seated breathing & thoracic openers", "Low lunge, lizard & pigeon hip openers", "Standing & seated hamstring lengthening", "Supine spinal twists & guided relaxation"],
      breakdown: { warmup: "6-min mindful centering & joint warm-up", main: "33-minute full-body deep restorative stretching", cooldown: "6-min calm rest" }
    },
    {
      id: "tm-ibx-60-hour",
      audience: "adult",
      ytId: "AWiibHqL73E",
      title: "60-Min Endurance Hour Treadmill Intervals",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 60,
      intensity: "Moderate",
      rpe: 8,
      muscles: ["quads", "hamstrings", "glutes", "calves", "core"],
      tags: ["Treadmill Run", "60 Min", "Endurance"],
      cues: "Full 1-hour coached endurance treadmill run structured into manageable interval blocks.",
      exercises: ["8-min relaxed aerobic warm-up", "4 structured endurance cruise blocks (8–10 min)", "Controlled 2-min recovery jogs & hydration cues", "Closing 3-min strong finish + 5-min cool-down walk"],
      breakdown: { warmup: "8-min progressive walk-to-jog build", main: "47-minute coached distance endurance blocks with form & pacing cues", cooldown: "5-min gradual slowdown walk" }
    },
    {
      id: "tm-ibx-60-speed",
      audience: "adult",
      ytId: "xD9lbN0iqyY",
      title: "60-Min Speed Day Treadmill Follow-Along",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 60,
      intensity: "High",
      rpe: 9,
      muscles: ["quads", "hamstrings", "glutes", "calves", "core"],
      tags: ["Treadmill Run", "60 Min", "Speed Day"],
      cues: "High-energy 60-minute speed interval workout mixing fast surges and steady recoveries.",
      exercises: ["8-min warm-up jog + stride pickups", "Speed ladder intervals (30s / 60s / 90s pushes)", "Mid-hour tempo cruise + recovery jogs", "Final sprint set + 5-min walk cool-down"],
      breakdown: { warmup: "8-min easy jog & turnover drills", main: "47-minute speed-focused interval blocks", cooldown: "5-min recovery walk" }
    },
    {
      id: "tm-ibx-60-runwalk",
      audience: "all",
      ytId: "hy1N-0QTJW4",
      title: "60-Min Run-Walk Intervals Treadmill Workout",
      creator: "IBX Running",
      channelId: "ibx-running",
      trustedTop10: true,
      category: "treadmill",
      workoutType: "treadmill",
      coach: "female",
      minutes: 60,
      intensity: "Moderate",
      rpe: 6,
      muscles: ["quads", "hamstrings", "glutes", "calves"],
      tags: ["Treadmill Run", "60 Min", "Run-Walk"],
      cues: "Approachable 1-hour run-walk intervals ideal for building aerobic base comfortably.",
      exercises: ["6-min brisk walk warm-up", "Alternating steady run blocks & brisk walk recoveries", "Mid-session gentle incline/pace check-ins", "5-min easy cool-down walk"],
      breakdown: { warmup: "6-min easy walk ramp-up", main: "49-minute manageable run-walk aerobic intervals", cooldown: "5-min gentle walk" }
    },
    {
      id: "str-cg-60-full",
      audience: "adult",
      ytId: "d81BLEzBXOg",
      title: "60-Min Full Body Dumbbell Strength & Cardio",
      creator: "Caroline Girvan",
      channelId: "caroline-girvan",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "female",
      minutes: 60,
      intensity: "High",
      rpe: 9,
      muscles: ["quads", "glutes", "hamstrings", "chest", "lats", "shoulders", "core"],
      tags: ["Strength", "60 Min", "Full Body"],
      cues: "Full 1-hour dumbbell circuit combining compound strength lifts with athletic conditioning.",
      exercises: ["Heavy dumbbell squats, lunges & RDLs", "Push-ups, chest presses & back rows", "Shoulder presses & lateral raises", "Core & conditioning circuit finishers"],
      breakdown: { warmup: "5-min dynamic mobility & activation", main: "50-minute multi-round full-body dumbbell strength & conditioning", cooldown: "5-min head-to-toe stretch" }
    },
    {
      id: "str-sc-60-full",
      audience: "adult",
      ytId: "VywU0lR4mgs",
      title: "60-Min Full Body Strength Workout (Dirty 30)",
      creator: "Sydney Cummings Houdyshell",
      channelId: "sydney-cummings",
      trustedTop10: true,
      category: "strength",
      workoutType: "strength",
      coach: "female",
      minutes: 60,
      intensity: "High",
      rpe: 8,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders", "biceps", "triceps", "core"],
      tags: ["Strength", "60 Min", "Coached"],
      cues: "Coached 60-minute complete strength session hitting legs, back, chest, arms, and core.",
      exercises: ["Compound lower-body squat & hinge supersets", "Chest press, bent-over row & shoulder press blocks", "Arm isolation curls & tricep extensions", "Mat core circuit + coached cool-down"],
      breakdown: { warmup: "5-min guided dynamic warm-up", main: "49-minute full-body progressive strength blocks", cooldown: "6-min guided stretching cool-down" }
    },
    {
      id: "hiit-sc-60-full",
      audience: "adult",
      ytId: "8twRGtpr48w",
      title: "60-Min Full Body HIIT Workout",
      creator: "Sydney Cummings Houdyshell",
      channelId: "sydney-cummings",
      trustedTop10: true,
      category: "hiit",
      workoutType: "hiit",
      coach: "female",
      minutes: 60,
      intensity: "High",
      rpe: 9,
      muscles: ["quads", "glutes", "core", "shoulders", "calves", "chest"],
      tags: ["HIIT", "60 Min", "Full Body"],
      cues: "Full 1-hour coached HIIT cardio and conditioning workout with structured rest periods.",
      exercises: ["Dynamic athletic cardio warm-up", "High-energy bodyweight & dumbbell HIIT intervals", "Power squats, skaters, burpees & mountain climbers", "Core conditioning + extended cool-down stretch"],
      breakdown: { warmup: "6-min progressive cardio warm-up", main: "48-minute coached full-body HIIT circuits", cooldown: "6-min recovery cool-down & stretch" }
    }
  ];

  // Canonical Workout Type & Concise 3–5 Exercise Bullets + Full Breakdown per Video
  const WORKOUT_DETAILS = {
    "tm-hiit-20": {
      workoutType: "treadmill",
      exercises: ["3-min easy warm-up jog + stride drills", "Block 1: 45s fast surge / 45s recovery jog", "Block 2: 60s hard run / 30s jog repeats", "Block 3: 30s sprint pushes + 2-min cool-down walk"],
      breakdown: { warmup: "3-min progressive walk-to-jog warm-up & cadence check", main: "3 coached HIIT interval blocks alternating fast surges (30s–60s) with controlled active jog recoveries", cooldown: "2-min gradual pace drop & easy walk flush" }
    },
    "tm-speed-20": {
      workoutType: "treadmill",
      exercises: ["3-min relaxed warm-up jog", "Short 30s speed-play pickups to sharpen cadence", "Rolling 1-min fast pace pushes with recovery jogs", "Final 60s strong finish + easy walk cool-down"],
      breakdown: { warmup: "3-min easy pace build-up", main: "Structured speed-play pickups (30s–60s) targeting leg turnover and crisp running form", cooldown: "2-min recovery walk and steady breathing" }
    },
    "tm-tempo-30": {
      workoutType: "treadmill",
      exercises: ["5-min aerobic warm-up build", "3 sustained tempo pace blocks (5–6 min each)", "Controlled 90s easy jog recoveries between blocks", "Final pace kick + 3-min walk cool-down"],
      breakdown: { warmup: "5-min easy aerobic build to running rhythm", main: "Sustained tempo threshold blocks with steady breathing cues and short active recoveries", cooldown: "3-min gentle slowdown to walking pace" }
    },
    "tm-prog-30": {
      workoutType: "treadmill",
      exercises: ["5-min comfortable base pace warm-up", "Progressive speed climbs every 3–4 minutes", "Threshold cruising block with posture cues", "Fastest final 2-min push + 3-min cool-down walk"],
      breakdown: { warmup: "5-min relaxed base jog", main: "Step-by-step speed progression climbing from easy to comfortably hard pace", cooldown: "3-min deceleration walk" }
    },
    "tm-male-20": {
      workoutType: "treadmill",
      exercises: ["3-min brisk walk to light jog warm-up", "Structured 60s run / 60s recovery build-up rounds", "Mid-session speed ladder pushes", "Strong 60s final sprint + 2-min walk cool-down"],
      breakdown: { warmup: "3-min gradual ramp-up", main: "Coached interval build-up rounds with live speed cues suitable for beginners to intermediates", cooldown: "2-min easy recovery walk" }
    },
    "tm-male-30-circuit": {
      workoutType: "treadmill",
      exercises: ["Treadmill warm-up jog + speed rounds", "Floor circuit: bodyweight squats & push-ups", "Treadmill hill/speed interval pushes", "Floor conditioning: mountain climbers & planks"],
      breakdown: { warmup: "4-min treadmill jog and dynamic mobility", main: "Hybrid bootcamp alternating 3–4 min treadmill surges with off-treadmill bodyweight circuits", cooldown: "3-min recovery walk and light stretch" }
    },
    "tm-rpe-30": {
      workoutType: "treadmill",
      exercises: ["5-min RPE 4–5 easy warm-up jog", "Effort-guided RPE 7–8 speed intervals", "Active RPE 4 recovery jogs between surges", "3-min easy cool-down walk"],
      breakdown: { warmup: "5-min easy feel-based warm-up", main: "1–10 effort-guided speed intervals adaptable to any treadmill pace", cooldown: "3-min relaxed cool-down walk" }
    },
    "tm-male-gtn-30": {
      workoutType: "treadmill",
      exercises: ["5-min cadence warm-up drills", "High-cadence speed intervals (90s efforts)", "Controlled recovery jog windows", "Closing pace kick + 3-min cool-down"],
      breakdown: { warmup: "5-min smooth cadence build", main: "Structured interval blocks focusing on running economy and quick foot turnover", cooldown: "3-min progressive slowdown" }
    },
    "tm-ibx-10-shred": {
      workoutType: "treadmill",
      exercises: ["90s rapid warm-up jog", "30s/30s fast sprint & recovery intervals", "45s intense speed push block", "Final 30s all-out sprint + 60s cool-down walk"],
      breakdown: { warmup: "90s brisk walk-to-jog ramp", main: "Back-to-back high-intensity sprint surges with brief active recoveries", cooldown: "60s gradual walk down" }
    },
    "tm-ibx-10-little": {
      workoutType: "treadmill",
      exercises: ["2-min easy jog warm-up", "Short 30s–45s push pace intervals", "Easy recovery jogs between pushes", "Strong 45s closing run + quick walk down"],
      breakdown: { warmup: "2-min easy pace start", main: "Accessible 10-minute interval surges built for a fast energy boost", cooldown: "60s relaxed cool-down walk" }
    },
    "tm-erin-10-hiit": {
      workoutType: "treadmill",
      exercises: ["2-min progressive warm-up jog", "Fast 30s speed surges with 30s recoveries", "Mid-run speed pickup challenge", "Big 60s finish push + 60s walk cool-down"],
      breakdown: { warmup: "2-min warm-up jog", main: "Punchy 30s–60s speed intervals building to a strong finish", cooldown: "60s walk & catch breath" }
    },
    "tm-ibx-15-prog": {
      workoutType: "treadmill",
      exercises: ["3-min easy base pace warm-up", "Speed increases every 2–3 minutes", "Steady tempo push through final 4 minutes", "2-min recovery walk cool-down"],
      breakdown: { warmup: "3-min relaxed jog", main: "Continuous progressive pace climb finishing at strong threshold effort", cooldown: "2-min easy walk" }
    },
    "tm-ibx-15-int": {
      workoutType: "treadmill",
      exercises: ["2.5-min warm-up jog", "60s strong run / 30s recovery jog repeats", "Mid-workout cadence & posture focus", "Final 60s kick + 2-min walk cool-down"],
      breakdown: { warmup: "2.5-min smooth jog warm-up", main: "Classic 60s-on / 30s-off interval rounds building speed and stamina", cooldown: "2-min recovery walk" }
    },
    "str-mix-td-30": {
      workoutType: "strength",
      exercises: ["Dumbbell goblet squats & reverse lunges", "Bent-over dumbbell rows & chest presses", "Romanian deadlifts (RDLs) & overhead presses", "Core finishers + standing stretch"],
      breakdown: { warmup: "3-min dynamic joint prep & bodyweight squats", main: "Compound full-body dumbbell circuits pairing lower-body, upper-body push/pull, and power rounds", cooldown: "2-min full-body cool-down stretch" }
    },
    "str-mix-td-home30": {
      workoutType: "strength",
      exercises: ["Dumbbell front squats & split squats", "Single-arm / dual bent-over rows", "Floor chest press & shoulder press", "Plank pull-throughs & glute bridges"],
      breakdown: { warmup: "3-min shoulder rolls, hinges, and light lunges", main: "Single-pair dumbbell strength circuits hitting legs, back, chest, shoulders, and core", cooldown: "2-min standing hamstring & chest stretch" }
    },
    "str-f-cg-mighty": {
      workoutType: "strength",
      exercises: ["Controlled tempo dumbbell squats & RDLs", "Push-ups & heavy dumbbell chest presses", "Renegade / bent-over rows & lateral raises", "Static lunges & glute bridge finisher"],
      breakdown: { warmup: "Short mobility primer (optional extra warm-up)", main: "Timer-driven slow-tempo compound dumbbell sets focused on muscle tension", cooldown: "2-min hip, back, and shoulder stretch" }
    },
    "str-f-cg-epic": {
      workoutType: "strength",
      exercises: ["Beginner-paced dumbbell squats & hip hinges", "Alternating dumbbell shoulder presses", "Supported rows & floor presses", "Controlled bodyweight core holds"],
      breakdown: { warmup: "3-min gentle dynamic movement prep", main: "Balanced work-to-rest intervals teaching clean dumbbell form across all major muscles", cooldown: "2-min full-body stretch" }
    },
    "str-f-sc-mob30": {
      workoutType: "strength",
      exercises: ["Mobility flow: hip openers & thoracic twists", "Dumbbell squats, reverse lunges, and RDLs", "Overhead press & bent-over back rows", "Guided post-lift stretch & decompression"],
      breakdown: { warmup: "4-min coached dynamic mobility warm-up", main: "Full-body dumbbell strength rounds paired with active mobility work", cooldown: "4-min coached stretching cool-down" }
    },
    "str-f-sc-comp30": {
      workoutType: "strength",
      exercises: ["Goblet squats & weighted glute bridges", "Dumbbell chest press, curls & tricep extensions", "Bent-over rows & standing shoulder presses", "Core brace circuit + coached cool-down"],
      breakdown: { warmup: "3-min full-body dynamic warm-up", main: "Complete upper/lower dumbbell circuits with real-time tempo coaching", cooldown: "3-min guided full-body cool-down" }
    },
    "str-f-sc-floor30": {
      workoutType: "strength",
      exercises: ["Floor dumbbell chest press & skullcrushers", "Glute bridge marches & single-leg bridges", "Tall-kneeling overhead presses & curls", "Dead bugs, hollow holds & mat stretch"],
      breakdown: { warmup: "3-min mat mobility & cat-cow prep", main: "100% floor-based low-impact dumbbell strength targeting glutes, chest, arms, and core", cooldown: "3-min supine hip & spine stretch" }
    },
    "str-f-madfit-db20": {
      workoutType: "strength",
      exercises: ["Quiet goblet squats & sumo squats", "Reverse lunges with bicep curls", "Bent-over dumbbell rows & shoulder presses", "Standing core crunches (zero jumping)"],
      breakdown: { warmup: "2-min low-impact standing warm-up", main: "Apartment-friendly zero-jumping dumbbell strength circuit in a small space", cooldown: "2-min easy stretch" }
    },
    "str-f-madfit-bw20": {
      workoutType: "strength",
      exercises: ["Bodyweight squats & slow pulsing lunges", "Modified/full push-ups & tricep dips", "Glute bridges & bird-dog core stability", "Forearm plank holds (zero jumping)"],
      breakdown: { warmup: "2-min gentle joint warm-up", main: "No-equipment, zero-jumping bodyweight toning circuit great for beginners", cooldown: "2-min relaxing stretch" }
    },
    "str-f-ga-30": {
      workoutType: "hiit",
      exercises: ["50s work / 10s rest no-repeat dumbbell flow", "Squat-to-press & dumbbell swings", "Alternating lunges & renegade rows", "Weighted core twists & athletic finishers"],
      breakdown: { warmup: "3-min upbeat full-body warm-up", main: "High-energy 50s/10s no-repeat athletic dumbbell HIIT rounds", cooldown: "3-min stretch & recovery breathing" }
    },
    "str-mix-jt-upper": {
      workoutType: "strength",
      exercises: ["Dumbbell chest press & incline/floor flies", "Bent-over rows & reverse flies", "Overhead shoulder press & lateral raises", "Bicep curls & overhead tricep extensions"],
      breakdown: { warmup: "2.5-min arm circles, shoulder openers, and scap squeezes", main: "Focused push/pull upper-body dumbbell split with dual beginner/advanced pacing", cooldown: "2-min chest, lat, and arm stretch" }
    },
    "str-mix-jt-lower": {
      workoutType: "strength",
      exercises: ["Dumbbell goblet squats & sumo squats", "Reverse & lateral lunges", "Romanian deadlifts (RDLs) & calf raises", "Glute bridge drive finisher"],
      breakdown: { warmup: "2.5-min hip circles, glute activation, and bodyweight squats", main: "Lower-body dumbbell power rounds targeting quads, glutes, and hamstrings", cooldown: "2-min quad, hamstring, and figure-4 stretch" }
    },
    "str-m-ch-full": {
      workoutType: "hiit",
      exercises: ["Explosive push-ups & shoulder taps", "Jump/bodyweight squats & lunges", "Burpees & mountain climber bursts", "High-tempo hollow body & plank core finisher"],
      breakdown: { warmup: "2-min quick bodyweight activation", main: "Fast-paced athletic bodyweight conditioning & core circuit", cooldown: "2-min recovery breathing & stretch" }
    },
    "str-m-fw-upper": {
      workoutType: "strength",
      exercises: ["Standing dumbbell shoulder press & front raises", "Bent-over dumbbell rows & upright rows", "Floor chest press & push-up burnout", "Alternating bicep curls & tricep kickbacks"],
      breakdown: { warmup: "2-min shoulder & upper-back mobility", main: "Structured upper-body dumbbell sculpt hitting shoulders, back, chest, and arms", cooldown: "2-min upper-body stretch" }
    },
    "str-cg-45-upper": {
      workoutType: "strength",
      exercises: ["Heavy dumbbell chest press & push-up supersets", "Single-arm & dual bent-over back rows", "Arnold presses, lateral & rear delt raises", "Bicep curl + tricep extension burnout finisher"],
      breakdown: { warmup: "4-min upper-body dynamic warm-up", main: "45-minute EPIC II upper-body dumbbell & bodyweight hypertrophy blocks", cooldown: "3-min chest, shoulder, and lat stretch" }
    },
    "str-cg-45-legs": {
      workoutType: "strength",
      exercises: ["Heavy dumbbell squats & heel-elevated squats", "Romanian deadlifts (RDLs) & sumo deadlifts", "Bulgarian split squats & reverse lunges", "Weighted glute bridges & calf raise finisher"],
      breakdown: { warmup: "4-min hip & ankle mobility primer", main: "45-minute structured lower-body strength blocks targeting quads, hamstrings, and glutes", cooldown: "3-min deep leg & hip cool-down" }
    },
    "box-nate-15": {
      workoutType: "boxing",
      exercises: ["Guard stance & jab-cross rhythm warm-up", "3-min boxing rounds: 1-2-3-2 hook combos", "Slips, rolls, and uppercut power bursts", "Final speed-punch burnout round"],
      breakdown: { warmup: "2-min shadow stance, shoulder looseners, and footwork", main: "High-energy coached boxing combo rounds with defensive head movement", cooldown: "1.5-min shoulder & calf stretch" }
    },
    "box-nate-20": {
      workoutType: "boxing",
      exercises: ["All-standing boxing footwork & jab warm-up", "Shadow boxing combos (jabs, crosses, hooks, uppercuts)", "Slip-and-counter defensive conditioning intervals", "Standing core & rapid punch-out finisher"],
      breakdown: { warmup: "3-min light shadow boxing and bounce", main: "20-minute all-standing no-equipment boxing and cardio conditioning rounds", cooldown: "2-min standing shoulder & back stretch" }
    },
    "box-nate-30": {
      workoutType: "boxing",
      exercises: ["Low-impact rhythm stance & basic punch drill", "Progressive jab-cross-hook-uppercut rounds", "Controlled bob-and-weave conditioning (no jumping)", "Active recovery footwork + full-body cool-down"],
      breakdown: { warmup: "4-min accessible boxing warm-up", main: "30-minute low-impact, all-levels coached boxing rounds building endurance without joint pounding", cooldown: "3-min shoulder, hip, and calf cool-down" }
    },
    "core-madfit-10": {
      workoutType: "core",
      exercises: ["Dead bugs & heel taps for deep core activation", "Bicycle crunches & toe reaches", "Reverse crunches & flutter kicks", "Forearm plank & side plank holds"],
      breakdown: { warmup: "60s gentle spinal tilt & breath bracing", main: "Continuous 10-minute floor core circuit hitting upper abs, lower abs, and obliques", cooldown: "60s cobra stretch & child's pose" }
    },
    "hiit-jt-15-tempo": {
      workoutType: "hiit",
      exercises: ["Tempo bodyweight squats & speed skaters", "High knees / low-impact march drives", "Push-up to shoulder tap & mountain climbers", "Squat pulses & plank jack finisher"],
      breakdown: { warmup: "2-min dynamic standing warm-up", main: "No-repeat tempo HIIT intervals with dual coach high/low-impact options", cooldown: "2-min standing stretch" }
    },
    "hiit-jt-15-low": {
      workoutType: "hiit",
      exercises: ["Reverse lunge to knee drive (no jumping)", "Walkout inchworms & controlled push-ups", "Sumo squat pulses & lateral step-touches", "Standing oblique crunches & plank hold"],
      breakdown: { warmup: "2-min joint-friendly warm-up", main: "15-minute low-impact strength-meets-HIIT bodyweight rounds", cooldown: "2-min relaxed stretch" }
    },
    "hiit-ga-15-sweat": {
      workoutType: "hiit",
      exercises: ["Fast squat jumps & alternating lunges", "Burpee / step-back conditioning intervals", "Skater hops & high-knee sprints", "Mountain climbers & plank-up finisher"],
      breakdown: { warmup: "2-min cardio ramp-up", main: "Non-stop 15-minute no-repeat athletic HIIT cardio circuit", cooldown: "2-min heart-rate recovery & stretch" }
    },
    "mob-ywa-5-morning": {
      workoutType: "mobility",
      exercises: ["Seated breath check-in & neck/shoulder rolls", "Cat-cow spinal waves", "Downward-facing dog pedal stretch", "Gentle forward fold & upward salute"],
      breakdown: { warmup: "60s grounding breath & neck release", main: "Gentle 3-minute spine, shoulder, and hamstring wake-up flow", cooldown: "60s tall posture reset" }
    },
    "mob-thuy-10-stretch": {
      workoutType: "mobility",
      exercises: ["Neck, chest & side-body opening stretches", "Cat-cow & thread-the-needle upper back release", "Low lunge hip flexor & hamstring stretch", "Child's pose decompression"],
      breakdown: { warmup: "2-min slow breathing & gentle neck tilts", main: "6-minute head-to-toe joint & muscle tension release flow", cooldown: "2-min restful child's pose" }
    },
    "mob-f-ywa-20": {
      workoutType: "mobility",
      exercises: ["Cat-cow & gentle thoracic spine twists", "Downward dog & slow hamstring lengthening", "Low lunge hip opener & pigeon/figure-4", "Supine spinal twist & restful breathing"],
      breakdown: { warmup: "3-min calm breathing & neck/shoulder release", main: "14-minute full-body gentle yoga stretch unwinding hips, back, and legs", cooldown: "3-min supine relaxation" }
    },
    "mob-f-ywa-run18": {
      workoutType: "mobility",
      exercises: ["Standing calf & Achilles stretch", "Half-splits hamstring lengthener", "Low lunge quad & hip flexor opener", "Reclined figure-4 glute & IT-band release"],
      breakdown: { warmup: "2-min heart-rate lowering breath", main: "13-minute runner-specific lower-body & hip recovery flow", cooldown: "3-min legs-up/supine reset" }
    },
    "mob-f-ywa-6": {
      workoutType: "mobility",
      exercises: ["Standing side stretches & forward fold", "Low lunge hip flexor release", "Downward dog calf & back stretch", "Child's pose breath reset"],
      breakdown: { warmup: "60s slow exhale & shoulder drop", main: "4-minute post-workout stretch targeting hips, spine, and hamstrings", cooldown: "60s calming child's pose" }
    },
    "mob-f-cf-15": {
      workoutType: "mobility",
      exercises: ["90/90 hip rotations & ankle mobility", "World's greatest stretch thoracic openers", "Active hamstring & adductor mobility", "Shoulder decompression & child's pose"],
      breakdown: { warmup: "2-min breath & spinal articulation", main: "11-minute athletic joint-range mobility sequence for hips, spine, and shoulders", cooldown: "2-min deep breathing reset" }
    },
    "mob-m-sv-15": {
      workoutType: "mobility",
      exercises: ["Lower-back knees-to-chest decompression", "Hamstring & glute figure-4 floor stretches", "Thoracic open-book twists", "Quad & hip flexor release"],
      breakdown: { warmup: "2-min gentle breath & pelvic tilts", main: "11-minute targeted soreness-relief stretch routine", cooldown: "2-min full-body relaxation" }
    },
    "mob-f-gs-15": {
      workoutType: "mobility",
      exercises: ["Downward dog calf & hamstring flush", "Lizard lunge deep hip opener", "Seated forward fold & glute stretch", "Supine lower-back twist"],
      breakdown: { warmup: "2-min standing shake-out & breath", main: "11-minute post-run lower-body recovery flow", cooldown: "2-min calm recovery pose" }
    },
    "youth-ben-15": {
      workoutType: "strength",
      exercises: ["Athletic stance quick-feet warm-up", "Bodyweight squats & balanced reverse lunges", "Controlled push-ups & bear crawl holds", "Lateral hops & core plank finish"],
      breakdown: { warmup: "3-min dynamic athletic footwork & arm swings", main: "10-minute joint-safe youth bodyweight strength and movement control", cooldown: "2-min light stretch" }
    },
    "youth-agility-15": {
      workoutType: "hiit",
      exercises: ["Fast-feet ladder & line-hop drills", "Lateral shuffle & stick-landing balance", "Split-stance reaction footwork", "Core balance holds & cool-down"],
      breakdown: { warmup: "3-min light bounce & ankle warm-up", main: "10-minute agility, coordination, and change-of-direction drills", cooldown: "2-min balance & stretch" }
    },
    "youth-sports-15": {
      workoutType: "hiit",
      exercises: ["Multi-directional athletic hops & shuffles", "Squat-to-reach & skater stick landings", "Plank shoulder taps & mountain climbers", "Active cool-down stretches"],
      breakdown: { warmup: "3-min sports-style dynamic warm-up", main: "10-minute fun youth sports conditioning circuit", cooldown: "2-min recovery stretch" }
    }
  };

  WORKOUTS.forEach((w) => {
    const det = WORKOUT_DETAILS[w.id];
    if (det) {
      w.workoutType = det.workoutType;
      w.exercises = det.exercises;
      w.breakdown = det.breakdown;
    } else {
      w.workoutType = w.workoutType || (w.category === "youth" ? "hiit" : w.category) || "strength";
      w.exercises = w.exercises || [w.cues || "Guided workout session"];
      w.breakdown = w.breakdown || { warmup: "2–3 min dynamic warm-up", main: w.cues || "Main workout session", cooldown: "2 min cool-down stretch" };
    }
  });

  // 8 Fundamental 3D Biomechanical Exercises
  const EXERCISES_3D = [
    {
      id: "squat",
      name: "Bodyweight Athletic Squat",
      group: "legs",
      setsReps: "3 × 12 reps",
      muscles: ["quads", "glutes", "core"],
      angleLabel: "Knee ~90° · Neutral Spine",
      cues: [
        "Set feet shoulder-width; keep heels planted flat on the floor.",
        "Sit hips back and down while tracking knees over middle toes.",
        "Keep chest proud and drive smoothly through mid-foot to stand."
      ],
      model3d: {
        clipId: "bodyweight-squat",
        muscles: [
          { name: "Quads", share: 1.0 },
          { name: "Glutes", share: 0.85 },
          { name: "Adductors", share: 0.5 },
          { name: "Hamstrings", share: 0.35 }
        ],
        mistakes: [
          { id: "knees", label: "Knees cave in", region: "knees" },
          { id: "heels", label: "Heels come off the floor", region: "feet" },
          { id: "back", label: "Back rounds", region: "back" }
        ]
      }
    },
    {
      id: "lunge",
      name: "Controlled Reverse Lunge",
      group: "legs",
      setsReps: "3 × 10 / leg",
      muscles: ["quads", "glutes", "hamstrings", "core"],
      angleLabel: "Front Knee 90° · Tall Torso",
      cues: [
        "Step straight back onto the ball of your back foot.",
        "Lower your back knee softly toward the floor with a steady front shin.",
        "Push through your front heel to stand tall with balance."
      ],
      model3d: {
        clipId: "bodyweight-reverse-lunge",
        muscles: [
          { name: "Quads", share: 1.0 },
          { name: "Glutes", share: 0.9 },
          { name: "Hamstrings", share: 0.45 },
          { name: "Adductors", share: 0.4 },
          { name: "Calves", share: 0.3 }
        ],
        mistakes: [
          { id: "knees", label: "Knees cave in", region: "knees" },
          { id: "lean", label: "Torso tips over the front leg", region: "torso" },
          { id: "half", label: "Back knee stays too high", region: "knees" }
        ]
      }
    },
    {
      id: "bridge",
      name: "Glute Bridge Hold & Drive",
      group: "legs",
      setsReps: "3 × 12 reps",
      muscles: ["glutes", "hamstrings", "lowerBack", "core"],
      angleLabel: "Hip Extension 180°",
      cues: [
        "Plant heels hip-width apart with ribs tucked softly down.",
        "Squeeze glutes to lift hips until shoulders, hips, and knees line up.",
        "Pause 1 second at top without overarching your lower back."
      ],
      model3d: {
        clipId: "glute-bridge",
        muscles: [
          { name: "Glutes", share: 1.0 },
          { name: "Hamstrings", share: 0.7 },
          { name: "Quads", share: 0.3 },
          { name: "Core", share: 0.3 }
        ],
        mistakes: [
          { id: "half", label: "Hips stop too low", region: "hips" },
          { id: "arch", label: "Lower back arches", region: "back" },
          { id: "tempo", label: "Rushing the reps", region: "torso" }
        ]
      }
    },
    {
      id: "skater",
      name: "Lateral Skater Stick-Landing",
      group: "legs",
      setsReps: "3 × 10 / side",
      muscles: ["glutes", "quads", "calves", "core"],
      angleLabel: "Soft Landing · Knee Aligned",
      cues: [
        "Push sideways off your standing foot in an athletic stance.",
        "Land quietly on one foot with knee tracking over your toes.",
        "Hold balance for 1 full second before bounding back."
      ],
      model3d: {
        clipId: "skater-bound",
        muscles: [
          { name: "Glutes", share: 1.0 },
          { name: "Abductors", share: 0.9 },
          { name: "Quads", share: 0.8 },
          { name: "Adductors", share: 0.6 },
          { name: "Calves", share: 0.6 },
          { name: "Hamstrings", share: 0.4 }
        ],
        mistakes: [
          { id: "knees", label: "Knees cave in", region: "knees" },
          { id: "stiff", label: "Landing on stiff legs", region: "knees" },
          { id: "lean", label: "Chest falls forward", region: "torso" }
        ]
      }
    },
    {
      id: "pushup",
      name: "Controlled Push-Up",
      group: "upper",
      setsReps: "3 × 10 reps",
      muscles: ["chest", "shoulders", "triceps", "core"],
      angleLabel: "Elbows ~45° · Straight Line",
      cues: [
        "Place hands just outside shoulder width; brace your core.",
        "Lower chest smoothly with elbows angled halfway toward your sides.",
        "Press the floor away evenly without letting your hips sag."
      ],
      model3d: {
        clipId: "push-up",
        muscles: [
          { name: "Chest", share: 1.0 },
          { name: "Triceps", share: 0.8 },
          { name: "Front Delts", share: 0.7 },
          { name: "Core", share: 0.4 }
        ],
        mistakes: [
          { id: "sag", label: "Hips sag", region: "hips" },
          { id: "pike", label: "Hips are too high", region: "hips" },
          { id: "half", label: "Only half of the way down", region: "elbows" }
        ]
      }
    },
    {
      id: "row",
      name: "Hinge Bent-Over Row",
      group: "upper",
      setsReps: "3 × 12 reps",
      muscles: ["lats", "traps", "biceps", "lowerBack"],
      angleLabel: "Hip Hinge ~45° · Flat Back",
      cues: [
        "Soften knees and hinge hips back while keeping a flat back.",
        "Pull elbows back toward hips, squeezing shoulder blades together.",
        "Lower slowly for 2 full seconds on every rep."
      ],
      model3d: {
        clipId: "dumbbell-row-bilateral",
        muscles: [
          { name: "Upper Back", share: 1.0 },
          { name: "Lats", share: 0.9 },
          { name: "Rear Delts", share: 0.6 },
          { name: "Biceps", share: 0.6 },
          { name: "Traps", share: 0.5 },
          { name: "Lower Back", share: 0.4 }
        ],
        mistakes: [
          { id: "back", label: "Back rounds", region: "back" },
          { id: "swing", label: "Body jerks up", region: "back" },
          { id: "half", label: "Elbows stop too early", region: "elbows" }
        ]
      }
    },
    {
      id: "press",
      name: "Tall Overhead Press",
      group: "upper",
      setsReps: "3 × 10 reps",
      muscles: ["shoulders", "triceps", "traps", "core"],
      angleLabel: "Straight Overhead · Core Tight",
      cues: [
        "Start at shoulder height with wrists stacked directly over elbows.",
        "Press straight overhead until arms frame your ears without leaning back.",
        "Tighten your abs to protect your lower back."
      ],
      model3d: {
        clipId: "standing-dumbbell-overhead-press",
        muscles: [
          { name: "Front Delts", share: 1.0 },
          { name: "Side Delts", share: 0.7 },
          { name: "Triceps", share: 0.7 },
          { name: "Traps", share: 0.3 }
        ],
        mistakes: [
          { id: "arch", label: "Lower back arches", region: "back" },
          { id: "half", label: "Arms stop short", region: "elbows" },
          { id: "front", label: "Weight drifts forward", region: "arms" }
        ]
      }
    },
    {
      id: "plank",
      name: "Athletic Forearm Plank",
      group: "upper",
      setsReps: "3 × 35 sec",
      muscles: ["core", "shoulders", "glutes"],
      angleLabel: "Straight Head-to-Heel Line",
      cues: [
        "Place elbows right under shoulders and press forearms into the floor.",
        "Gently squeeze legs and glutes so your body stays in one straight line.",
        "Take calm, steady breaths throughout the hold."
      ],
      model3d: {
        clipId: "front-plank-on-elbows",
        muscles: [
          { name: "Core", share: 1.0 },
          { name: "Front Delts", share: 0.4 },
          { name: "Glutes", share: 0.3 },
          { name: "Quads", share: 0.3 }
        ],
        mistakes: [
          { id: "sag", label: "Hips sag", region: "hips" },
          { id: "pike", label: "Hips are too high", region: "hips" },
          { id: "neck", label: "Head drops forward", region: "neck" }
        ]
      }
    }
  ];

  const DEFAULT_CHECKLIST = [
    { id: "hab_workout",   label: "Workout" },
    { id: "hab_steps",     label: "Steps (8k+)" },
    { id: "hab_mobility",  label: "Mobility (10m)" },
    { id: "hab_hydration", label: "Hydration" },
    { id: "hab_protein",   label: "Protein Target" }
  ];

  const DEFAULT_PLAN_ADULT = {
    Mon: "Full Body Strength (30m)",
    Tue: "Coached Treadmill HIIT (20m)",
    Wed: "Upper Body + Core (20m)",
    Thu: "Yoga Stretch & Recovery (20m)",
    Fri: "Lower Body Power (20m)",
    Sat: "30m Progression / Tempo Run",
    Sun: "Active Rest & Walk"
  };

  const DEFAULT_PLAN_YOUTH = {
    Mon: "Split Mixer: Legs → Upper",
    Tue: "Youth Agility & Footwork (15m)",
    Wed: "Split Mixer: Upper → Legs",
    Thu: "Mobility & Balance Reset (15m)",
    Fri: "Full Body Mix + 3D Form Check",
    Sat: "Sports & Agility Cardio (15m)",
    Sun: "Play & Recovery"
  };

  const SEASONS = {
    winter: { label: "Winter", desc: "Deep twilight blue/slate snow peaks with frosty mist" },
    spring: { label: "Spring", desc: "Cool dawn teal/sage ridge with soft morning glow" },
    summer: { label: "Summer", desc: "Warm coastal blue/indigo dusk with subtle golden horizon" },
    fall:   { label: "Fall",   desc: "Muted amber/plum pine ridge at dusk" }
  };

  function getAutoSeason(dateObj) {
    const m = (dateObj || new Date()).getMonth();
    if (m === 11 || m === 0 || m === 1) return "winter";
    if (m >= 2 && m <= 4) return "spring";
    if (m >= 5 && m <= 7) return "summer";
    return "fall";
  }

  function matchTrustedChannel(authorName, authorUrl) {
    const normName = String(authorName || "").trim().toLowerCase();
    const normUrl = String(authorUrl || "").trim().toLowerCase();
    return TOP_10_CHANNELS.find((ch) => {
      if (normName && ch.name.toLowerCase() === normName) return true;
      if (normUrl && normUrl.includes(ch.handle.toLowerCase())) return true;
      return false;
    }) || null;
  }

  function buildTrustedYouTubeSearchUrl(query, channelId) {
    const q = String(query || "").trim();
    if (channelId && channelId !== "all") {
      const ch = TOP_10_CHANNELS.find((c) => c.id === channelId);
      if (ch) {
        return q
          ? `https://www.youtube.com/${ch.handle}/search?query=${encodeURIComponent(q)}`
          : ch.url;
      }
    }
    const scoped = q ? `${q} workout follow along` : "full body strength workout follow along";
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(scoped)}`;
  }

  function getAllWorkouts(customVideos) {
    const extras = Array.isArray(customVideos) ? customVideos : [];
    return extras.concat(WORKOUTS);
  }

  function getWorkoutById(id, customVideos) {
    return getAllWorkouts(customVideos).find((w) => w.id === id) || WORKOUTS[0];
  }

  function getExerciseById(id) {
    return EXERCISES_3D.find((e) => e.id === id) || EXERCISES_3D[0];
  }

  function getDefaultWorkoutForProfile(mode, coachPref) {
    const pref = coachPref || "mix";
    if (mode === "youth") {
      return WORKOUTS.find((w) => w.category === "youth" && (pref === "mix" || w.coach === pref))
        || WORKOUTS.find((w) => w.category === "youth");
    }
    return WORKOUTS.find((w) => w.category === "treadmill" && (pref === "mix" || w.coach === pref))
      || WORKOUTS.find((w) => w.category === "strength" && (pref === "mix" || w.coach === pref))
      || WORKOUTS[0];
  }

  function buildSplitQueue(mode, swapOrder) {
    const legs = EXERCISES_3D.filter((e) => e.group === "legs");
    const upper = EXERCISES_3D.filter((e) => e.group === "upper");
    if (mode === "legs") return legs;
    if (mode === "upper") return upper;
    if (mode === "full") {
      const mixed = [];
      const len = Math.max(legs.length, upper.length);
      for (let i = 0; i < len; i++) {
        if (legs[i]) mixed.push(legs[i]);
        if (upper[i]) mixed.push(upper[i]);
      }
      return mixed;
    }
    return swapOrder ? upper.concat(legs) : legs.concat(upper);
  }

  const DURATION_FILTERS = [
    { id: "all", label: "All" },
    { id: 5,     label: "5 min" },
    { id: 10,    label: "10 min" },
    { id: 15,    label: "15 min" },
    { id: 20,    label: "20 min" },
    { id: 30,    label: "30 min" },
    { id: 45,    label: "45 min" },
    { id: 60,    label: "60 min" }
  ];

  const TYPE_FILTERS = [
    { id: "all",       label: "All" },
    { id: "treadmill", label: "Treadmill Run" },
    { id: "strength",  label: "Strength" },
    { id: "hiit",      label: "HIIT" },
    { id: "core",      label: "Core" },
    { id: "boxing",    label: "Boxing" },
    { id: "mobility",  label: "Mobility/Yoga" }
  ];

  function getWorkoutTypeMeta(typeId) {
    return TYPE_FILTERS.find((t) => t.id === typeId) || { id: "strength", label: "Strength" };
  }

  function filterWorkoutsStrict({ mode, duration, type, favoritesOnly, favorites, customVideos }) {
    const allowed = getWorkoutsForMode(mode, customVideos);
    const favSet = new Set(Array.isArray(favorites) ? favorites : []);
    return allowed.filter((w) => {
      if (favoritesOnly && !favSet.has(w.id)) return false;
      if (duration !== "all" && duration !== "" && duration != null) {
        if (Number(w.minutes) !== Number(duration)) return false;
      }
      if (type && type !== "all") {
        const wType = w.workoutType || (w.category === "youth" ? "hiit" : w.category);
        if (wType !== type) return false;
      }
      return true;
    });
  }

  // Curated 3D Guided Sessions (built strictly from the 8 verified 3D clips — shared Browse Grid & Preview flow)
  const GUIDED_3D_SESSIONS = [
    {
      id: "g3d-core-5",
      source: "3d",
      audience: "all",
      title: "5-Min Core & Glute Activation (3D)",
      creator: "3D Guided",
      workoutType: "core",
      category: "core",
      minutes: 5,
      rpe: 5,
      muscles: ["core", "glutes", "shoulders"],
      exerciseIds: ["plank", "bridge"],
      exercises: ["Athletic Forearm Plank (2 × 30s)", "Glute Bridge Hold & Drive (2 × 12)", "Controlled rib-tuck breathing reset"],
      breakdown: { warmup: "30s easy posture check & deep breath", main: "2 rounds alternating Forearm Plank and Glute Bridge Hold with live 3D form guide", cooldown: "30s gentle spine release" }
    },
    {
      id: "g3d-mob-5",
      source: "3d",
      audience: "all",
      title: "5-Min Hip & Squat Prep (3D)",
      creator: "3D Guided",
      workoutType: "mobility",
      category: "mobility",
      minutes: 5,
      rpe: 4,
      muscles: ["glutes", "quads", "hamstrings", "core"],
      exerciseIds: ["bridge", "squat", "lunge"],
      exercises: ["Glute Bridge Hold & Drive (2 × 10)", "Bodyweight Athletic Squat (2 × 10 slow)", "Controlled Reverse Lunge (1 × 8 / leg)"],
      breakdown: { warmup: "30s hip & ankle circles", main: "Slow-tempo 3D-guided mobility & control sequence opening hips and knees", cooldown: "30s relaxed standing shake-out" }
    },
    {
      id: "g3d-core-10",
      source: "3d",
      audience: "all",
      title: "10-Min Athletic Core Stability (3D)",
      creator: "3D Guided",
      workoutType: "core",
      category: "core",
      minutes: 10,
      rpe: 6,
      muscles: ["core", "glutes", "shoulders", "chest"],
      exerciseIds: ["plank", "bridge", "pushup", "squat"],
      exercises: ["Athletic Forearm Plank (3 × 35s)", "Glute Bridge Hold & Drive (3 × 12)", "Controlled Push-Up (3 × 10)", "Bodyweight Athletic Squat (2 × 12)"],
      breakdown: { warmup: "60s brace & shoulder prep", main: "3 crisp 3D-guided trunk stability & anti-sag rounds", cooldown: "60s calm breathing reset" }
    },
    {
      id: "g3d-recovery-10",
      source: "3d",
      audience: "all",
      title: "10-Min Low-Impact Control & Mobility (3D)",
      creator: "3D Guided",
      workoutType: "mobility",
      category: "mobility",
      minutes: 10,
      rpe: 4,
      muscles: ["glutes", "hamstrings", "core", "lowerBack"],
      exerciseIds: ["bridge", "plank", "lunge"],
      exercises: ["Glute Bridge Hold & Drive (3 × 12 slow)", "Athletic Forearm Plank (3 × 30s)", "Controlled Reverse Lunge (2 × 8 / leg)"],
      breakdown: { warmup: "60s slow rhythmic breathing", main: "Controlled low-impact 3D movement sequence restoring hip and trunk alignment", cooldown: "60s easy floor stretch" }
    },
    {
      id: "g3d-upper-15",
      source: "3d",
      audience: "all",
      title: "15-Min Upper Body Push & Pull (3D)",
      creator: "3D Guided",
      workoutType: "strength",
      category: "strength",
      minutes: 15,
      rpe: 7,
      muscles: ["chest", "lats", "shoulders", "triceps", "biceps", "core"],
      exerciseIds: ["pushup", "row", "press", "plank"],
      exercises: ["Controlled Push-Up (3 × 10)", "Hinge Bent-Over Row (3 × 12)", "Tall Overhead Press (3 × 10)", "Athletic Forearm Plank (3 × 35s)"],
      breakdown: { warmup: "2-min arm circles & scapular prep", main: "3 balanced 3D push/pull upper-body rounds with Good vs. Mistake visual checks", cooldown: "2-min chest & shoulder stretch" }
    },
    {
      id: "g3d-legs-15",
      source: "3d",
      audience: "all",
      title: "15-Min Legs & Glutes Power (3D)",
      creator: "3D Guided",
      workoutType: "strength",
      category: "strength",
      minutes: 15,
      rpe: 7,
      muscles: ["quads", "glutes", "hamstrings", "calves", "core"],
      exerciseIds: ["squat", "lunge", "bridge", "skater"],
      exercises: ["Bodyweight Athletic Squat (3 × 12)", "Controlled Reverse Lunge (3 × 10 / leg)", "Glute Bridge Hold & Drive (3 × 12)", "Lateral Skater Stick-Landing (3 × 10 / side)"],
      breakdown: { warmup: "2-min bodyweight hinges & knee tracking prep", main: "3 complete lower-body 3D rounds hitting quads, glutes, hamstrings, and landing control", cooldown: "2-min quad & hip stretch" }
    },
    {
      id: "g3d-hiit-15",
      source: "3d",
      audience: "all",
      title: "15-Min Lateral Speed & Power Circuit (3D)",
      creator: "3D Guided",
      workoutType: "hiit",
      category: "hiit",
      minutes: 15,
      rpe: 8,
      muscles: ["glutes", "quads", "calves", "chest", "core"],
      exerciseIds: ["skater", "squat", "pushup", "lunge", "plank"],
      exercises: ["Lateral Skater Stick-Landing (3 × 10 / side)", "Bodyweight Athletic Squat (3 × 15)", "Controlled Push-Up (3 × 10)", "Controlled Reverse Lunge (3 × 10 / leg)", "Athletic Forearm Plank (3 × 35s)"],
      breakdown: { warmup: "2-min light bounce & dynamic stance", main: "Athletic 3D conditioning circuit pairing lateral bounds with compound strength drills", cooldown: "2-min recovery walk & stretch" }
    },
    {
      id: "g3d-full-20",
      source: "3d",
      audience: "all",
      title: "20-Min Full Body Athletic Foundation (3D)",
      creator: "3D Guided",
      workoutType: "strength",
      category: "strength",
      minutes: 20,
      rpe: 7,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders", "core"],
      exerciseIds: ["lunge", "pushup", "row", "squat", "press", "plank"],
      exercises: ["Controlled Reverse Lunge (3 × 10 / leg)", "Controlled Push-Up (3 × 10)", "Hinge Bent-Over Row (3 × 12)", "Bodyweight Athletic Squat & Overhead Press", "Athletic Forearm Plank finisher"],
      breakdown: { warmup: "2.5-min full-body dynamic prep", main: "6 foundational 3D drills cycling lower body, upper push/pull, and core stability", cooldown: "2.5-min full-body cool-down" }
    },
    {
      id: "g3d-youth-split-20",
      source: "3d",
      audience: "youth",
      title: "20-Min Youth Split Mixer (Legs + Upper 3D)",
      creator: "3D Guided · Split Mixer",
      workoutType: "strength",
      category: "youth",
      minutes: 20,
      rpe: 7,
      muscles: ["quads", "glutes", "chest", "lats", "shoulders", "core"],
      exerciseIds: ["squat", "lunge", "bridge", "skater", "pushup", "row", "press", "plank"],
      exercises: ["Legs Block: Squat, Reverse Lunge, Bridge, Skater", "Upper Block: Push-Up, Row, Overhead Press, Plank", "Live Split Mixer order toggle (Legs ↔ Upper)", "Interactive Good Form vs. Mistake cues"],
      breakdown: { warmup: "3-min dynamic athletic stance prep", main: "Customizable Youth Split Mixer across all 8 verified 3D biomechanical drills", cooldown: "2-min stretch & balance reset" }
    },
    {
      id: "g3d-full-30",
      source: "3d",
      audience: "all",
      title: "30-Min Total Body 3D Strength (All 8 Drills)",
      creator: "3D Guided",
      workoutType: "strength",
      category: "strength",
      minutes: 30,
      rpe: 8,
      muscles: ["quads", "glutes", "hamstrings", "chest", "lats", "shoulders", "core"],
      exerciseIds: ["squat", "pushup", "lunge", "row", "bridge", "press", "skater", "plank"],
      exercises: ["Lower: Squat, Reverse Lunge, Glute Bridge, Skater", "Upper: Push-Up, Bent-Over Row, Overhead Press", "Core: Athletic Forearm Plank (3 × 40s)", "Full 8-drill progressive strength circuit"],
      breakdown: { warmup: "3-min full-body joint prep", main: "All 8 verified 3D drills structured into a complete 30-minute strength session", cooldown: "3-min full-body stretch" }
    }
  ];

  function get3DSessionById(id) {
    return GUIDED_3D_SESSIONS.find((s) => s.id === id) || GUIDED_3D_SESSIONS[0];
  }

  function filter3DSessionsStrict({ mode, duration, type, favoritesOnly, favorites }) {
    const favSet = new Set(Array.isArray(favorites) ? favorites : []);
    return GUIDED_3D_SESSIONS.filter((s) => {
      if (!isWorkoutAllowedForMode(s, mode)) return false;
      if (favoritesOnly && !favSet.has(s.id)) return false;
      if (duration !== "all" && duration !== "" && duration != null) {
        if (Number(s.minutes) !== Number(duration)) return false;
      }
      if (type && type !== "all") {
        if (s.workoutType !== type) return false;
      }
      return true;
    });
  }

  function getAllFavoritesStrict({ mode, duration, type, favorites, customVideos }) {
    const ytFavs = filterWorkoutsStrict({ mode, duration, type, favoritesOnly: true, favorites, customVideos });
    const g3dFavs = filter3DSessionsStrict({ mode, duration, type, favoritesOnly: true, favorites });
    return g3dFavs.concat(ytFavs);
  }

  function buildFindMoreYouTubeUrl({ duration, type, mode }) {
    const parts = [];
    if (duration && duration !== "all") parts.push(`${duration} min`);
    if (type && type !== "all") {
      const meta = getWorkoutTypeMeta(type);
      parts.push(meta.label.toLowerCase());
    }
    if (mode === "youth") parts.push("youth beginner bodyweight");
    parts.push("workout follow along");
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(parts.join(" "))}`;
  }

  const FOCUS_CHIPS = [
    { id: "auto",     label: "Auto",         short: "Auto" },
    { id: "upper",    label: "Upper",        short: "Upper" },
    { id: "legs",     label: "Legs",         short: "Legs" },
    { id: "full",     label: "Full Body",    short: "Full" },
    { id: "core",     label: "Core",         short: "Core" },
    { id: "cardio",   label: "Run / Cardio", short: "Run" },
    { id: "recovery", label: "Recovery",     short: "Recover" }
  ];

  const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function getFocusMeta(focusId) {
    return FOCUS_CHIPS.find((f) => f.id === focusId) || FOCUS_CHIPS[3];
  }

  function isWorkoutAllowedForMode(w, mode) {
    if (!w) return false;
    const aud = w.audience || "adult";
    if (mode === "youth") return aud === "youth" || aud === "all";
    return aud === "adult" || aud === "all";
  }

  function getWorkoutsForMode(mode, customVideos) {
    return getAllWorkouts(customVideos).filter((w) => isWorkoutAllowedForMode(w, mode));
  }

  function getWorkoutsForFocus(focusId, mode, coachPref, customVideos) {
    const allowed = getWorkoutsForMode(mode, customVideos);
    const pref = coachPref || "mix";
    const isYouth = mode === "youth";
    const focus = focusId || "full";

    const matchesFocus = (w) => {
      const text = `${w.title} ${(w.tags || []).join(" ")} ${w.cues || ""}`.toLowerCase();
      const mus = new Set(w.muscles || []);
      if (focus === "recovery") return w.category === "mobility";
      if (focus === "cardio") return w.category === "treadmill" || (isYouth && w.category === "youth");
      if (focus === "upper") return w.category === "strength" && (/upper/.test(text) || (mus.has("chest") && !mus.has("quads")));
      if (focus === "legs") return w.category === "strength" && (/lower|leg/.test(text) || (mus.has("quads") && !mus.has("chest")));
      if (focus === "core") return mus.has("core") && (w.category === "strength" || w.category === "youth");
      return w.category === "strength" || (isYouth && w.category === "youth");
    };

    let list = allowed.filter(matchesFocus);
    // In Adult mode, fall back to other allowed non-mobility/mobility workouts; in Youth mode NEVER pull adult videos.
    if (!list.length && !isYouth) {
      list = allowed.filter((w) => (focus === "recovery" ? w.category === "mobility" : w.category !== "mobility"));
    }

    return list.slice().sort((a, b) => {
      if (isYouth) {
        if (a.audience === "youth" && b.audience !== "youth") return -1;
        if (b.audience === "youth" && a.audience !== "youth") return 1;
      }
      if (a.trustedTop10 && !b.trustedTop10) return -1;
      if (b.trustedTop10 && !a.trustedTop10) return 1;
      if (pref !== "mix") {
        if (a.coach === pref && b.coach !== pref) return -1;
        if (b.coach === pref && a.coach !== pref) return 1;
      }
      return 0;
    });
  }

  function get3DPlaylistForFocus(focusId, splitMixer, isYouth) {
    const byId = (id) => getExerciseById(id);
    if (focusId === "upper") return ["pushup", "row", "press", "plank"].map(byId);
    if (focusId === "legs") return ["squat", "lunge", "bridge", "skater"].map(byId);
    if (focusId === "core") return ["plank", "bridge", "pushup", "squat"].map(byId);
    if (focusId === "cardio") return ["skater", "squat", "lunge", "plank"].map(byId);
    if (focusId === "recovery") return ["bridge", "plank", "lunge"].map(byId);
    if (isYouth && splitMixer) return buildSplitQueue(splitMixer.mode, splitMixer.swapOrder);
    return ["lunge", "pushup", "row", "squat", "press", "plank"].map(byId);
  }

  global.PulseData = {
    TOP_10_CHANNELS,
    MUSCLES,
    WORKOUTS,
    EXERCISES_3D,
    GUIDED_3D_SESSIONS,
    DURATION_FILTERS,
    TYPE_FILTERS,
    FOCUS_CHIPS,
    WEEK_DAYS,
    DEFAULT_CHECKLIST,
    DEFAULT_PLAN_ADULT,
    DEFAULT_PLAN_YOUTH,
    SEASONS,
    getAutoSeason,
    matchTrustedChannel,
    buildTrustedYouTubeSearchUrl,
    getAllWorkouts,
    getWorkoutById,
    getExerciseById,
    getDefaultWorkoutForProfile,
    buildSplitQueue,
    getFocusMeta,
    getWorkoutTypeMeta,
    get3DSessionById,
    filterWorkoutsStrict,
    filter3DSessionsStrict,
    getAllFavoritesStrict,
    buildFindMoreYouTubeUrl,
    isWorkoutAllowedForMode,
    getWorkoutsForMode,
    getWorkoutsForFocus,
    get3DPlaylistForFocus
  };
})(window);
