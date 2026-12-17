const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { getExerciseLibrary } = require("../services/training-plan");

const router = express.Router();
router.use(authenticate);
const BUILTIN_EXERCISES = new Map(getExerciseLibrary().map(exercise => [exercise.name.toLowerCase(), exercise]));

router.get("/", (req, res) => {
  const workouts = db.prepare("SELECT date,duration,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC").all(req.user.sub);
  const checkins = db.prepare("SELECT * FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC").all(req.user.sub)
    .map(row => ({ ...row, muscles: parseArray(row.muscles) }));
  const muscleWork = new Map();

  for (const workout of workouts) {
    for (const exercise of parseArray(workout.exercises)) {
      const catalogExercise = BUILTIN_EXERCISES.get(String(exercise.exerciseName || exercise.name || "").toLowerCase());
      const muscles = Array.isArray(exercise.muscles) ? exercise.muscles : catalogExercise?.muscles || [];
      const stats = exerciseStats(exercise);
      for (const muscle of muscles) {
        const existing = muscleWork.get(muscle);
        if (existing && workout.date < existing.lastTrained) continue;
        const entry = workout.date > (existing?.lastTrained || "")
          ? { lastTrained: workout.date, totalSets: 0, volume: 0, duration: 0 }
          : existing || { lastTrained: workout.date, totalSets: 0, volume: 0, duration: 0 };
        entry.totalSets += stats.sets;
        entry.volume += stats.volume;
        entry.duration += stats.duration;
        muscleWork.set(muscle, entry);
      }
    }
  }

  const latestCheckin = checkins[0];
  const checkinAge = latestCheckin ? Date.now() - Date.parse(latestCheckin.created_at) : Infinity;
  const highFatigueCheckin = latestCheckin && checkinAge >= 0 && checkinAge <= 72 * 60 * 60 * 1000 && (
    latestCheckin.status === "Very fatigued" ||
    latestCheckin.status === "Experiencing discomfort" ||
    latestCheckin.soreness === "High"
  ) ? latestCheckin : null;
  const highFatigueMuscles = new Set(highFatigueCheckin?.muscles || []);
  if (highFatigueCheckin && highFatigueMuscles.size === 0) {
    const checkinTime = Date.parse(highFatigueCheckin.created_at);
    for (const [muscle, entry] of muscleWork) {
      if (Date.now() - Date.parse(`${entry.lastTrained}T12:00:00`) < 72 * 60 * 60 * 1000 &&
          Date.now() >= checkinTime - 24 * 60 * 60 * 1000) {
        highFatigueMuscles.add(muscle);
      }
    }
  }

  const recovery = [...new Set([...DEFAULT_MUSCLES, ...muscleWork.keys()])].map(muscle => {
    const work = muscleWork.get(muscle);
    if (!work) {
      return { muscle, lastTrained: null, remainingHours: 0, ready: true, status: "untrained", totalSets: 0, volume: 0 };
    }
    const elapsedHours = Math.max(0, (Date.now() - Date.parse(`${work.lastTrained}T12:00:00`)) / 3600000);
    const expectedRecoveryHours = estimateRecoveryHours(work);
    const remainingHours = Math.max(0, Math.ceil(expectedRecoveryHours - elapsedHours));
    const reportedFatigue = highFatigueMuscles.has(muscle);
    const status = reportedFatigue ? "fatigued" : remainingHours > 0 ? "recovering" : "ready";
    return {
      muscle,
      lastTrained: work.lastTrained,
      remainingHours,
      ready: status === "ready",
      status,
      totalSets: work.totalSets,
      volume: work.volume,
      expectedRecoveryHours
    };
  });

  res.json({
    recovery,
    checkins,
    recentlyTrained: [...muscleWork.entries()].map(([muscle, work]) => ({ muscle, lastTrained: work.lastTrained, totalSets: work.totalSets, volume: work.volume }))
  });
});

router.post("/check-in", (req, res) => {
  const { status, soreness, notes, muscles } = req.body;
  const allowedStatuses = ["Feeling recovered", "A little fatigued", "Very fatigued", "Experiencing discomfort"];
  const allowedSoreness = ["None", "Light", "Moderate", "High", ""];
  if (!allowedStatuses.includes(status)) return res.status(400).json({ error: "Choose a valid fatigue status." });
  if (soreness && !allowedSoreness.includes(soreness)) return res.status(400).json({ error: "Choose a valid soreness level." });
  if (muscles !== undefined && (!Array.isArray(muscles) || muscles.some(muscle => typeof muscle !== "string" || muscle.length > 40))) {
    return res.status(400).json({ error: "Affected muscles must be a list of names." });
  }

  const result = db.prepare("INSERT INTO fatigue_checkins (user_id,status,soreness,muscles,notes,created_at) VALUES (?,?,?,?,?,?)")
    .run(req.user.sub, status, soreness || "", JSON.stringify(muscles || []), String(notes || "").slice(0, 1000), new Date().toISOString());
  const checkin = db.prepare("SELECT * FROM fatigue_checkins WHERE id=?").get(result.lastInsertRowid);
  res.status(201).json({ ...checkin, muscles: parseArray(checkin.muscles) });
});

const DEFAULT_MUSCLES = [
  "Chest", "Back", "Shoulders", "Biceps", "Triceps", "Forearms",
  "Quadriceps", "Hamstrings", "Glutes", "Calves", "Core"
];

function estimateRecoveryHours(work) {
  if (work.totalSets >= 15 || work.duration >= 900) return 72;
  if (work.totalSets >= 9 || work.duration >= 480) return 48;
  if (work.totalSets >= 5 || work.duration >= 180) return 36;
  return 24;
}

function exerciseStats(exercise) {
  const completedSets = Array.isArray(exercise.setLogs)
    ? exercise.setLogs.filter(set => set.completed)
    : null;
  if (completedSets) {
    return completedSets.reduce((total, set) => {
      const reps = Math.max(0, Number(set.reps) || 0);
      const weight = Math.max(0, Number(set.weight) || 0);
      return {
        sets: total.sets + 1,
        volume: total.volume + reps * (weight || 1),
        duration: total.duration + Math.max(0, Number(set.duration) || 0)
      };
    }, { sets: 0, volume: 0, duration: 0 });
  }
  const sets = Math.max(0, Number(exercise.completedSets ?? exercise.sets) || 0);
  const reps = Math.max(0, Number(exercise.reps) || 0);
  const weight = Math.max(0, Number(exercise.weight) || 0);
  return {
    sets,
    volume: sets * reps * (weight || 1),
    duration: Math.max(0, Number(exercise.duration) || 0)
  };
}

function parseArray(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

module.exports = router;
