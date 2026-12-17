const TRAINING_TYPES = ["Gym", "Calisthenics", "Home workouts", "Bodyweight training", "General fitness", "Isometric", "Endurance", "Mixed training"];
const GOALS = ["General fitness", "Strength", "Endurance", "Athletic performance", "Calisthenics skills", "Consistency", "Mobility"];
const EQUIPMENT = ["No equipment", "Dumbbells", "Barbell", "Bench", "Resistance bands", "Pull-up bar", "Gym machines", "Gym equipment"];
const LANGUAGES = ["it", "en", "es", "fr", "de"];
const SESSION_LENGTHS = [20, 30, 45, 60, 75, 90];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const EXERCISES = [
  { name: "Incline push-up", muscles: ["Chest", "Triceps", "Shoulders"], equipment: [], focus: ["push", "upper", "full"], difficulty: "Beginner", instructions: "Keep your body in a straight line and lower your chest toward a stable raised surface." },
  { name: "Push-up", muscles: ["Chest", "Triceps", "Shoulders", "Core"], equipment: [], focus: ["push", "upper", "full"], difficulty: "Intermediate", instructions: "Brace your core, keep your body straight, and lower with control." },
  { name: "Dumbbell floor press", muscles: ["Chest", "Triceps"], equipment: ["Dumbbells"], focus: ["push", "upper", "full"], difficulty: "Beginner", instructions: "Lie on the floor, lower the weights until your upper arms touch down, then press smoothly." },
  { name: "Bench press", muscles: ["Chest", "Triceps", "Shoulders"], equipment: ["Barbell", "Bench"], focus: ["push", "upper"], difficulty: "Intermediate", instructions: "Use a stable setup and controlled range; use a spotter for challenging loads." },
  { name: "Band chest press", muscles: ["Chest", "Triceps"], equipment: ["Resistance bands"], focus: ["push", "upper", "full"], difficulty: "Beginner", instructions: "Anchor the band securely behind you and press forward without locking your elbows." },
  { name: "Pike push-up", muscles: ["Shoulders", "Triceps"], equipment: [], focus: ["push", "upper"], difficulty: "Advanced", instructions: "Keep hips raised and lower your head between your hands with a comfortable range." },
  { name: "Dumbbell shoulder press", muscles: ["Shoulders", "Triceps"], equipment: ["Dumbbells"], focus: ["push", "upper"], difficulty: "Intermediate", instructions: "Brace your torso and press the weights overhead without arching your lower back." },
  { name: "Dumbbell lateral raise", muscles: ["Shoulders"], equipment: ["Dumbbells"], focus: ["push", "upper"], difficulty: "Beginner", instructions: "Raise light weights to the sides with a slight elbow bend and controlled lowering." },
  { name: "Pull-up", muscles: ["Back", "Biceps", "Forearms"], equipment: ["Pull-up bar"], focus: ["pull", "upper"], difficulty: "Advanced", instructions: "Start from a controlled hang and pull without swinging; use assistance if needed." },
  { name: "Dumbbell row", muscles: ["Back", "Biceps"], equipment: ["Dumbbells"], focus: ["pull", "upper", "full"], difficulty: "Beginner", instructions: "Support your torso and pull your elbow toward your hip without rotating." },
  { name: "Band row", muscles: ["Back", "Biceps"], equipment: ["Resistance bands"], focus: ["pull", "upper", "full"], difficulty: "Beginner", instructions: "Anchor the band securely, draw your elbows back, and pause with shoulder blades gently together." },
  { name: "Lat pulldown", muscles: ["Back", "Biceps"], equipment: ["Gym machines"], focus: ["pull", "upper"], difficulty: "Beginner", instructions: "Pull the bar toward your upper chest while keeping your torso steady." },
  { name: "Bird dog", muscles: ["Back", "Core"], equipment: [], focus: ["pull", "full"], difficulty: "Beginner", instructions: "Extend opposite arm and leg while keeping your hips level and spine neutral." },
  { name: "Dumbbell curl", muscles: ["Biceps", "Forearms"], equipment: ["Dumbbells"], focus: ["pull", "upper"], difficulty: "Beginner", instructions: "Keep elbows near your sides and curl without swinging your torso." },
  { name: "Band face pull", muscles: ["Back", "Shoulders"], equipment: ["Resistance bands"], focus: ["pull", "upper"], difficulty: "Beginner", instructions: "Pull the band toward your face with elbows high and shoulders relaxed." },
  { name: "Bodyweight squat", muscles: ["Quadriceps", "Glutes", "Core"], equipment: [], focus: ["legs", "lower", "full"], difficulty: "Beginner", instructions: "Sit your hips back, keep your feet planted, and use a comfortable depth." },
  { name: "Goblet squat", muscles: ["Quadriceps", "Glutes", "Core"], equipment: ["Dumbbells"], focus: ["legs", "lower", "full"], difficulty: "Beginner", instructions: "Hold one weight close to your chest and squat with a steady, upright torso." },
  { name: "Leg press", muscles: ["Quadriceps", "Glutes"], equipment: ["Gym machines"], focus: ["legs", "lower"], difficulty: "Beginner", instructions: "Use a controlled range and avoid locking your knees at the top." },
  { name: "Reverse lunge", muscles: ["Quadriceps", "Glutes", "Hamstrings"], equipment: [], focus: ["legs", "lower", "full"], difficulty: "Intermediate", instructions: "Step back softly, keep your front foot stable, and return without rushing." },
  { name: "Glute bridge", muscles: ["Glutes", "Hamstrings", "Core"], equipment: [], focus: ["legs", "lower", "full"], difficulty: "Beginner", instructions: "Press through your feet and lift your hips without overextending your back." },
  { name: "Dumbbell Romanian deadlift", muscles: ["Hamstrings", "Glutes", "Back"], equipment: ["Dumbbells"], focus: ["legs", "lower"], difficulty: "Intermediate", instructions: "Hinge at the hips with a soft knee bend and keep the weights close to your legs." },
  { name: "Calf raise", muscles: ["Calves"], equipment: [], focus: ["legs", "lower"], difficulty: "Beginner", instructions: "Rise onto your toes, pause briefly, then lower under control." },
  { name: "Dead bug", muscles: ["Core"], equipment: [], focus: ["upper", "lower", "full"], difficulty: "Beginner", instructions: "Keep your lower back gently grounded as you extend opposite limbs." },
  { name: "Plank", muscles: ["Core", "Shoulders"], equipment: [], focus: ["push", "pull", "legs", "upper", "lower", "full"], difficulty: "Beginner", instructions: "Keep a straight line from shoulders to heels and stop if your form changes." },
  { name: "Side plank", muscles: ["Core", "Shoulders"], equipment: [], focus: ["pull", "legs", "upper", "lower"], difficulty: "Intermediate", instructions: "Stack your shoulders and hips and hold a comfortable, steady position." },
  { name: "Wall sit", muscles: ["Quadriceps", "Glutes"], equipment: [], focus: ["legs", "lower"], difficulty: "Beginner", instructions: "Keep your back against a wall and choose a knee angle that feels comfortable." },
  { name: "Band leg curl", muscles: ["Hamstrings"], equipment: ["Resistance bands"], focus: ["legs", "lower"], difficulty: "Intermediate", instructions: "Anchor the band securely and curl your heel toward your body with control." },
  { name: "Leg extension", muscles: ["Quadriceps"], equipment: ["Gym machines"], focus: ["legs", "lower"], difficulty: "Beginner", instructions: "Use a comfortable range and control both the lift and return." },
  { name: "Cat-cow", muscles: ["Back", "Core"], equipment: [], focus: ["full", "upper", "lower"], difficulty: "Beginner", instructions: "On hands and knees, gently alternate between rounding and extending your spine with your breath." },
  { name: "World's greatest stretch", muscles: ["Glutes", "Hamstrings", "Shoulders"], equipment: [], focus: ["full", "upper", "lower"], difficulty: "Beginner", instructions: "Use a supported lunge, rotate your chest comfortably, then switch sides without forcing the range." },
  { name: "90/90 hip switch", muscles: ["Glutes"], equipment: [], focus: ["full", "lower", "legs"], difficulty: "Beginner", instructions: "Sit with both knees bent, rotate them gently from side to side, and use your hands for support if needed." },
  { name: "Thoracic rotation", muscles: ["Back", "Core"], equipment: [], focus: ["full", "upper", "pull"], difficulty: "Beginner", instructions: "From a comfortable kneeling or side-lying position, rotate your upper back without forcing the movement." },
  { name: "Shoulder wall slide", muscles: ["Shoulders", "Back"], equipment: [], focus: ["push", "upper", "full"], difficulty: "Beginner", instructions: "Stand near a wall and slide your arms upward only through a comfortable, controlled range." }
];

function normalizePreferences(value) {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const trainingInput = Array.isArray(input.trainingTypes) ? input.trainingTypes : input.training;
  const training = uniqueAllowed(trainingInput, TRAINING_TYPES);
  const goals = uniqueAllowed(input.goals, GOALS);
  const selectedEquipment = uniqueAllowed(input.equipment, EQUIPMENT);
  const equipment = selectedEquipment.length > 1
    ? selectedEquipment.filter(item => item !== "No equipment")
    : selectedEquipment;
  const level = ["Beginner", "Intermediate", "Advanced"].includes(input.fitnessLevel) ? input.fitnessLevel : "Beginner";
  const days = Number.parseInt(input.daysPerWeek, 10);
  const minutes = Number.parseInt(input.sessionMinutes, 10);
  const preferredDays = Array.isArray(input.preferredDays)
    ? [...new Set(input.preferredDays.map(Number).filter(day => Number.isInteger(day) && day >= 0 && day <= 6))]
    : [];
  const movementLimitations = Array.isArray(input.movementLimitations)
    ? [...new Set(input.movementLimitations.filter(item => typeof item === "string").map(item => item.trim()).filter(Boolean).slice(0, 20))]
    : [];
  return {
    ...input,
    fitnessLevel: level,
    training: training.length ? training : [legacyTraining(input.location)],
    goals: goals.length ? goals : ["General fitness"],
    daysPerWeek: Number.isInteger(days) ? Math.max(1, Math.min(7, days)) : 3,
    sessionMinutes: SESSION_LENGTHS.includes(minutes) ? minutes : 45,
    equipment: equipment.length ? equipment : ["No equipment"],
    language: LANGUAGES.includes(input.language) ? input.language : "it",
    preferredDays,
    movementLimitations,
    otherEquipment: typeof input.otherEquipment === "string" ? input.otherEquipment.trim().slice(0, 100) : ""
  };
}

function generateTrainingPlan(preferences, workouts = [], checkins = [], now = new Date()) {
  const prefs = normalizePreferences(preferences);
  const trainingCount = Math.min(prefs.daysPerWeek, 6);
  const focusCycle = focusCycleFor(trainingCount);
  const fatigue = checkins[0];
  const fatigueAge = fatigue?.created_at ? now.getTime() - Date.parse(fatigue.created_at) : 0;
  const recoveryNeeded = fatigue && fatigueAge >= 0 && fatigueAge <= 72 * 60 * 60 * 1000 && (
    fatigue.status === "Very fatigued" ||
    fatigue.status === "Experiencing discomfort" ||
    fatigue.soreness === "High"
  );
  const startOffset = recoveryNeeded ? 1 : 0;
  const preferredOffsets = prefs.preferredDays.length
    ? Array.from({ length: 7 }, (_, offset) => offset)
      .filter(offset => offset >= startOffset && prefs.preferredDays.includes(addDays(now, offset).getDay()))
      .slice(0, trainingCount)
    : [];
  const trainingOffsets = [...preferredOffsets];
  const balancedOffsets = trainingCount === 1
    ? [startOffset]
    : Array.from({ length: trainingCount }, (_, index) =>
      startOffset + Math.round(index * (6 - startOffset) / (trainingCount - 1)));
  for (const offset of [...balancedOffsets, ...Array.from({ length: 7 - startOffset }, (_, index) => index + startOffset)]) {
    if (trainingOffsets.length >= trainingCount) break;
    if (!trainingOffsets.includes(offset)) trainingOffsets.push(offset);
  }
  trainingOffsets.sort((a, b) => a - b);
  const recentNames = new Set();
  for (const workout of workouts.slice(0, 3)) {
    for (const exercise of parseExercises(workout.exercises)) {
      recentNames.add(String(exercise.exerciseName || exercise.name || "").toLowerCase());
    }
  }
  const schedule = [];
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const date = formatDate(addDays(now, dayOffset));
    const weekday = addDays(now, dayOffset).getDay();
    const sessionIndex = trainingOffsets.indexOf(dayOffset);
    if (sessionIndex === -1) {
      schedule.push({ id: date, date, restDay: true, title: recoveryNeeded && dayOffset === 0 ? "Recovery day" : "Rest day", workout: null });
      continue;
    }
    const focus = focusCycle[sessionIndex];
    const exercises = chooseExercises(focus, prefs, recentNames, sessionIndex);
    const targetMuscles = [...new Set(exercises.flatMap(exercise => exercise.muscles))];
    const sessionLength = prefs.sessionMinutes;
    const estimate = estimateDuration(exercises.length, prefs.fitnessLevel, sessionLength);
    schedule.push({
      id: date,
      date,
      restDay: false,
      title: workoutTitle(focus, sessionIndex, trainingCount),
      workout: {
        name: workoutTitle(focus, sessionIndex, trainingCount),
        category: prefs.training[0],
        focus,
        weekday: WEEKDAYS[weekday],
        targetMuscles,
        estimatedMinutes: estimate,
        exercises
      }
    });
  }
  return {
    generatedAt: now.toISOString(),
    startDate: schedule[0].date,
    endDate: schedule[6].date,
    preferences: prefs,
    trainingDays: schedule.filter(day => !day.restDay).length,
    restDays: schedule.filter(day => day.restDay).length,
    recoveryNote: recoveryNeeded ? "Your recent check-in suggests prioritizing recovery today. Skip training if you have pain or discomfort." : null,
    schedule
  };
}

function getExerciseLibrary() {
  return EXERCISES.map((exercise, index) => ({
    id: `builtin-${index + 1}`,
    name: exercise.name,
    movement: movementPattern(exercise.name),
    description: exercise.instructions,
    instructions: exercise.instructions,
    steps: exerciseSteps(exercise.name),
    commonMistakes: commonMistakes(exercise.name),
    muscles: exercise.muscles,
    primaryMuscle: exercise.muscles[0],
    secondaryMuscles: exercise.muscles.slice(1),
    equipment: exercise.equipment.length ? exercise.equipment : ["None"],
    difficulty: exercise.difficulty,
    category: isMobilityExercise(exercise.name)
      ? "Mobility"
      : exercise.equipment.some(item => ["Barbell", "Bench", "Gym machines", "Gym equipment"].includes(item))
        ? "Gym"
        : exercise.equipment.length ? "Home workouts" : "Calisthenics",
    categories: [...new Set([
      ...exercise.muscles,
      ...(exercise.focus.includes("full") ? ["Full body"] : []),
      isMobilityExercise(exercise.name)
        ? "Mobility"
        : exercise.equipment.some(item => ["Barbell", "Bench", "Gym machines", "Gym equipment"].includes(item))
          ? "Gym"
          : exercise.equipment.length ? "Home workouts" : "Calisthenics"
    ])],
    measurement: isTimedExercise(exercise.name) ? "Sets and duration" : "Sets and repetitions",
    sets: 2,
    reps: isTimedExercise(exercise.name) ? null : "8-12",
    duration: isTimedExercise(exercise.name) ? 30 : null,
    restSeconds: 60,
    demoId: exerciseDemoId(exercise.name)
  }));
}

function chooseExercises(focus, preferences, recentNames, sessionIndex) {
  const allowed = EXERCISES.filter(exercise =>
    exercise.focus.includes(focus) &&
    isEquipmentAvailable(exercise.equipment, preferences.equipment) &&
    (preferences.fitnessLevel === "Advanced" || exercise.difficulty !== "Advanced") &&
    !isMovementAvoided(exercise, preferences.movementLimitations)
  );
  const recentFriendly = allowed.filter(exercise => !recentNames.has(exercise.name.toLowerCase()));
  const pool = recentFriendly.length >= 3 ? recentFriendly : allowed;
  const count = Math.max(3, Math.min(6, Math.floor(preferences.sessionMinutes / 10)));
  const preferred = preferences.training.includes("Calisthenics") || preferences.training.includes("Bodyweight training");
  pool.sort((a, b) => {
    const aWeight =
      (preferred && a.equipment.length === 0 ? 1 : 0) +
      (preferences.goals.includes("Strength") && a.difficulty !== "Beginner" ? 1 : 0) +
      (preferences.goals.includes("Mobility") && isMobilityExercise(a.name) ? 3 : 0);
    const bWeight =
      (preferred && b.equipment.length === 0 ? 1 : 0) +
      (preferences.goals.includes("Strength") && b.difficulty !== "Beginner" ? 1 : 0) +
      (preferences.goals.includes("Mobility") && isMobilityExercise(b.name) ? 3 : 0);
    return bWeight - aWeight || a.name.localeCompare(b.name);
  });
  const rotation = sessionIndex % Math.max(1, pool.length);
  const ordered = pool.slice(rotation).concat(pool.slice(0, rotation));
  const selected = ordered.slice(0, count);
  return selected.map(exercise => prescription(exercise, preferences));
}

function prescription(exercise, preferences) {
  const endurance = preferences.goals.includes("Endurance");
  const sets = preferences.fitnessLevel === "Beginner" ? 2 : preferences.fitnessLevel === "Intermediate" ? 3 : 4;
  return {
    exerciseName: exercise.name,
    movement: movementPattern(exercise.name),
    muscles: exercise.muscles,
    equipment: exercise.equipment,
    difficulty: exercise.difficulty,
    sets,
    reps: endurance ? "12-15" : preferences.goals.includes("Strength") ? "6-10" : "8-12",
    duration: isTimedExercise(exercise.name) ? 30 : null,
    restSeconds: endurance ? 45 : preferences.fitnessLevel === "Beginner" ? 75 : 90,
    instructions: exercise.instructions,
    steps: exerciseSteps(exercise.name),
    commonMistakes: commonMistakes(exercise.name),
    primaryMuscle: exercise.muscles[0],
    demoId: exerciseDemoId(exercise.name)
  };
}

function focusCycleFor(count) {
  if (count === 1) return ["full"];
  if (count === 2) return ["upper", "lower"];
  if (count === 3) return ["full", "full", "full"];
  if (count === 4) return ["upper", "lower", "upper", "lower"];
  if (count === 5) return ["push", "pull", "legs", "upper", "lower"];
  return ["push", "pull", "legs", "push", "pull", "legs"];
}

function workoutTitle(focus, index, count) {
  const titles = {
    full: ["Full Body A", "Full Body B", "Full Body C"],
    upper: ["Upper Body", "Upper Body B"],
    lower: ["Lower Body", "Lower Body B"],
    push: ["Push"],
    pull: ["Pull"],
    legs: ["Legs"]
  };
  const focusTitles = titles[focus] || ["Training"];
  return count > 2 && focus === "full" ? focusTitles[index % focusTitles.length] : focusTitles[index % focusTitles.length];
}

function isEquipmentAvailable(required, available) {
  if (!required.length) return true;
  if (available.includes("Gym equipment")) return true;
  if (required.includes("Gym machines") && available.includes("Gym equipment")) return true;
  return required.every(item => available.includes(item));
}

function estimateDuration(exerciseCount, level, targetMinutes) {
  const minutesPerExercise = level === "Beginner" ? 6 : 8;
  return Math.min(targetMinutes, Math.max(15, exerciseCount * minutesPerExercise));
}

function uniqueAllowed(input, allowed) {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter(value => allowed.includes(value)))];
}

function exerciseDemoId(name) {
  const demos = {
    "Incline push-up": "incline-push-up",
    "Push-up": "push-up",
    "Dumbbell floor press": "dumbbell-floor-press",
    "Bench press": "bench-press",
    "Band chest press": "band-chest-press",
    "Pike push-up": "pike-push-up",
    "Dumbbell shoulder press": "shoulder-press",
    "Dumbbell lateral raise": "lateral-raise",
    "Pull-up": "pull-up",
    "Dumbbell row": "dumbbell-row",
    "Band row": "band-row",
    "Lat pulldown": "lat-pulldown",
    "Bird dog": "bird-dog",
    "Dumbbell curl": "bicep-curl",
    "Band face pull": "band-face-pull",
    "Bodyweight squat": "squat",
    "Goblet squat": "goblet-squat",
    "Leg press": "leg-press",
    "Reverse lunge": "reverse-lunge",
    "Glute bridge": "glute-bridge",
    "Dumbbell Romanian deadlift": "romanian-deadlift",
    "Calf raise": "calf-raise",
    "Dead bug": "dead-bug",
    "Plank": "plank",
    "Side plank": "side-plank",
    "Wall sit": "wall-sit",
    "Band leg curl": "band-leg-curl",
    "Leg extension": "leg-extension",
    "Cat-cow": "cat-cow",
    "World's greatest stretch": "worlds-greatest-stretch",
    "90/90 hip switch": "hip-switch",
    "Thoracic rotation": "thoracic-rotation",
    "Shoulder wall slide": "wall-slide"
  };
  return demos[name] || null;
}

function movementPattern(name) {
  const patterns = {
    "Incline push-up": "horizontal-push",
    "Push-up": "horizontal-push",
    "Dumbbell floor press": "horizontal-push",
    "Bench press": "horizontal-push",
    "Band chest press": "horizontal-push",
    "Pike push-up": "vertical-push",
    "Dumbbell shoulder press": "vertical-push",
    "Dumbbell lateral raise": "shoulder-isolation",
    "Pull-up": "vertical-pull",
    "Lat pulldown": "vertical-pull",
    "Dumbbell row": "horizontal-pull",
    "Band row": "horizontal-pull",
    "Band face pull": "horizontal-pull",
    "Dumbbell curl": "elbow-flexion",
    "Bodyweight squat": "squat",
    "Goblet squat": "squat",
    "Leg press": "squat",
    "Leg extension": "knee-extension",
    "Reverse lunge": "lunge",
    "Glute bridge": "hip-extension",
    "Dumbbell Romanian deadlift": "hip-hinge",
    "Band leg curl": "knee-flexion",
    "Calf raise": "plantar-flexion",
    "Bird dog": "core-stability",
    "Dead bug": "core-stability",
    "Plank": "core-stability",
    "Side plank": "core-stability",
    "Wall sit": "isometric-squat",
    "Cat-cow": "spinal-mobility",
    "World's greatest stretch": "mobility",
    "90/90 hip switch": "hip-mobility",
    "Thoracic rotation": "spinal-mobility",
    "Shoulder wall slide": "shoulder-mobility"
  };
  return patterns[name] || "other";
}

function isTimedExercise(name) {
  return ["Plank", "Side plank", "Wall sit"].includes(name);
}

function isMobilityExercise(name) {
  return ["Cat-cow", "World's greatest stretch", "90/90 hip switch", "Thoracic rotation", "Shoulder wall slide"].includes(name);
}

function isMovementAvoided(exercise, limitations) {
  const name = exercise.name.toLowerCase().replace(/[\s_-]+/g, "");
  return limitations.some(limitation => {
    const normalized = limitation.toLowerCase().replace(/[\s_-]+/g, "");
    if (normalized.length < 2) return false;
    if (name.includes(normalized) || normalized.includes(name)) return true;
    const movementTerms = {
      push: ["pushup", "press", "pikepushup"],
      press: ["pushup", "press"],
      pull: ["pullup", "pulldown", "row", "facepull"],
      squat: ["squat", "legpress"],
      lunge: ["lunge"],
      overhead: ["shoulderpress", "pikepushup"],
      hinge: ["romaniandeadlift", "row"],
      jumping: ["jump"]
    };
    const term = Object.keys(movementTerms).find(key => normalized.includes(key));
    return Boolean(term && movementTerms[term].some(move => name.includes(move)));
  });
}

function exerciseSteps(name) {
  const steps = {
    "Push-up": ["Set hands just wider than shoulders and brace your body.", "Lower your chest with control while keeping a straight line.", "Press the floor away to return to the start."],
    "Bodyweight squat": ["Stand with feet about shoulder-width apart.", "Sit your hips back and bend your knees to a comfortable depth.", "Press through your feet and stand tall."],
    "Pull-up": ["Hold the bar with a steady, comfortable grip.", "Pull your elbows down as you raise your chest toward the bar.", "Lower under control to the starting hang."],
    "Plank": ["Place forearms under shoulders and extend your legs.", "Brace your trunk and keep shoulders, hips, and heels aligned.", "Breathe steadily and stop when you can no longer hold position."],
    "Dumbbell curl": ["Stand tall with a dumbbell at each side.", "Bend your elbows to curl the weights without swinging.", "Lower the weights slowly to the starting position."],
    "Glute bridge": ["Lie on your back with knees bent and feet planted.", "Brace gently and lift your hips until your torso and thighs align.", "Lower your hips with control."]
  };
  return steps[name] || [exerciseDescription(name), "Move through a comfortable, controlled range of motion.", "Return slowly to the starting position and keep your breathing steady."];
}

function commonMistakes(name) {
  if (name.includes("squat") || name.includes("lunge")) return ["Allowing the knees to collapse inward.", "Rushing the lowering phase or forcing uncomfortable depth."];
  if (name.includes("press") || name.includes("push-up")) return ["Arching the lower back or losing a stable torso.", "Bouncing or locking the joints forcefully."];
  if (name.includes("row") || name.includes("pull")) return ["Swinging the body to create momentum.", "Shrugging the shoulders or cutting the controlled return short."];
  return ["Using momentum instead of controlled movement.", "Continuing when form or a comfortable range cannot be maintained."];
}

function exerciseDescription(name) {
  const exercise = EXERCISES.find(item => item.name === name);
  return exercise ? exercise.instructions : "Use a stable setup and a comfortable range of motion.";
}

function legacyTraining(location) {
  if (location === "At the gym") return "Gym";
  if (location === "At home") return "Home workouts";
  return "General fitness";
}

function parseExercises(value) {
  if (Array.isArray(value)) return value;
  return JSON.parse(value || "[]");
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

module.exports = { generateTrainingPlan, getExerciseLibrary, normalizePreferences };
