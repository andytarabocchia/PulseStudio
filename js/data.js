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
    }
  ];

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
    return ["squat", "pushup", "lunge", "row", "press", "plank"].map(byId);
  }

  global.PulseData = {
    TOP_10_CHANNELS,
    MUSCLES,
    WORKOUTS,
    EXERCISES_3D,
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
    isWorkoutAllowedForMode,
    getWorkoutsForMode,
    getWorkoutsForFocus,
    get3DPlaylistForFocus
  };
})(window);
