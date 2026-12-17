const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { normalizePreferences } = require("../services/training-plan");
const router = express.Router();
router.use(authenticate);
const LANGUAGES = new Set(["it", "en", "es", "fr", "de"]);
const THEMES = new Set(["dark", "light"]);
const UNITS = new Set(["Metric", "Imperial"]);

router.put("/profile", (req, res) => {
  db.prepare("UPDATE users SET name=?, preferences=?, settings=? WHERE id=?").run(
    String(req.body.name || "").trim(),
    JSON.stringify(req.body.preferences || {}),
    JSON.stringify(req.body.settings || {}),
    req.user.sub
  );
  res.json({ message: "Profile updated." });
});

router.put("/settings", (req, res) => {
  const user = db.prepare("SELECT name,preferences,settings FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  const body = req.body;
  const name = body.name === undefined ? user.name : String(body.name).trim();
  if (name.length > 80) return res.status(400).json({ error: "Name must be 80 characters or fewer." });
  if (body.language !== undefined && !LANGUAGES.has(body.language)) return res.status(400).json({ error: "Choose a supported language." });
  if (body.theme !== undefined && !THEMES.has(body.theme)) return res.status(400).json({ error: "Choose a supported theme." });
  if (body.units !== undefined && !UNITS.has(body.units)) return res.status(400).json({ error: "Choose a supported unit system." });

  const preferences = JSON.parse(user.preferences || "{}");
  if (body.equipment !== undefined) {
    if (!Array.isArray(body.equipment) || body.equipment.some(item => typeof item !== "string")) {
      return res.status(400).json({ error: "Equipment preferences must be a list." });
    }
    const updated = normalizePreferences({ ...preferences, equipment: body.equipment });
    preferences.equipment = updated.equipment;
  }
  if (body.language !== undefined) preferences.language = body.language;
  const settings = { ...JSON.parse(user.settings || "{}") };
  if (body.theme !== undefined) settings.theme = body.theme;
  if (body.units !== undefined) settings.units = body.units;
  db.prepare("UPDATE users SET name=?,preferences=?,settings=? WHERE id=?")
    .run(name, JSON.stringify(preferences), JSON.stringify(settings), req.user.sub);
  res.json({ message: "Settings saved.", preferences, settings, name });
});

router.put("/onboarding", (req, res) => {
  if (!req.body.preferences || typeof req.body.preferences !== "object" || Array.isArray(req.body.preferences)) {
    return res.status(400).json({ error: "Preferences must be an object." });
  }
  const user = db.prepare("SELECT preferences FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  const existingPreferences = JSON.parse(user.preferences || "{}");
  const preferences = normalizePreferences({ ...existingPreferences, ...req.body.preferences });
  db.prepare("UPDATE users SET preferences=?, onboarding_complete=1 WHERE id=?")
    .run(JSON.stringify(preferences), req.user.sub);
  res.json({ message: "Preferences saved." });
});

router.get("/export", (req, res) => {
  const user = db.prepare("SELECT email,name,preferences,settings,created_at FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  const workouts = db.prepare("SELECT date,name,category,notes,duration,exercises,created_at FROM workouts WHERE user_id=? ORDER BY date,id").all(req.user.sub)
    .map(row => ({ ...row, exercises: JSON.parse(row.exercises || "[]") }));
  const checkins = db.prepare("SELECT status,soreness,muscles,notes,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at").all(req.user.sub)
    .map(row => ({ ...row, muscles: JSON.parse(row.muscles || "[]") }));
  const customExercises = db.prepare("SELECT name,category,measurement,muscles,description FROM custom_exercises WHERE user_id=? ORDER BY id").all(req.user.sub)
    .map(row => ({ ...row, muscles: JSON.parse(row.muscles || "[]") }));
  const aiMessages = db.prepare("SELECT role,content,created_at FROM ai_messages WHERE user_id=? ORDER BY id").all(req.user.sub);
  const planRow = db.prepare("SELECT plan_json FROM training_plans WHERE user_id=?").get(req.user.sub);
  res.json({
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: { email: user.email, name: user.name, preferences: JSON.parse(user.preferences || "{}"), settings: JSON.parse(user.settings || "{}"), createdAt: user.created_at },
    workouts,
    fatigueCheckins: checkins,
    customExercises,
    aiMessages,
    trainingPlan: planRow ? JSON.parse(planRow.plan_json) : null
  });
});

router.post("/import", (req, res) => {
  const backup = req.body;
  const workouts = Array.isArray(backup) ? backup : backup.workouts;
  if (!Array.isArray(workouts) || workouts.length > 1000) {
    return res.status(400).json({ error: "Import must contain up to 1,000 workouts." });
  }
  for (const workout of workouts) {
    if (!workout || !/^\d{4}-\d{2}-\d{2}$/.test(String(workout.date || "")) ||
        typeof workout.name !== "string" || !workout.name.trim() ||
        typeof workout.category !== "string" || !workout.category.trim() ||
        !Array.isArray(workout.exercises) || workout.exercises.length === 0) {
      return res.status(400).json({ error: "Each imported workout needs a valid date, name, category, and at least one exercise." });
    }
  }
  const checkins = Array.isArray(backup.fatigueCheckins) ? backup.fatigueCheckins : [];
  if (checkins.some(item => !item || !["Feeling recovered", "A little fatigued", "Very fatigued", "Experiencing discomfort"].includes(item.status))) {
    return res.status(400).json({ error: "The backup contains an invalid fatigue check-in." });
  }
  const customExercises = Array.isArray(backup.customExercises) ? backup.customExercises : [];
  if (customExercises.some(item => !item || typeof item.name !== "string" || !item.name.trim() || !Array.isArray(item.muscles))) {
    return res.status(400).json({ error: "The backup contains an invalid custom exercise." });
  }
  const messages = Array.isArray(backup.aiMessages) ? backup.aiMessages : [];
  if (messages.some(item => !item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string")) {
    return res.status(400).json({ error: "The backup contains an invalid coach message." });
  }
  if (backup.trainingPlan !== undefined && backup.trainingPlan !== null &&
      (!backup.trainingPlan || !Array.isArray(backup.trainingPlan.schedule))) {
    return res.status(400).json({ error: "The backup training plan is invalid." });
  }

  const existingUser = db.prepare("SELECT name,preferences,settings FROM users WHERE id=?").get(req.user.sub);
  if (!existingUser) return res.status(404).json({ error: "User not found." });
  const incomingProfile = backup.profile && typeof backup.profile === "object" ? backup.profile : {};
  const preferences = incomingProfile.preferences && typeof incomingProfile.preferences === "object"
    ? normalizePreferences(incomingProfile.preferences)
    : JSON.parse(existingUser.preferences || "{}");
  const settings = incomingProfile.settings && typeof incomingProfile.settings === "object"
    ? { ...JSON.parse(existingUser.settings || "{}"), ...incomingProfile.settings }
    : JSON.parse(existingUser.settings || "{}");
  const importedName = typeof incomingProfile.name === "string" && incomingProfile.name.trim()
    ? incomingProfile.name.trim().slice(0, 80)
    : existingUser.name;
  const now = new Date().toISOString();
  const importData = db.transaction(() => {
    db.prepare("UPDATE users SET name=?,preferences=?,settings=? WHERE id=?")
      .run(importedName, JSON.stringify(preferences), JSON.stringify(settings), req.user.sub);
    const insertWorkout = db.prepare("INSERT INTO workouts (user_id,date,name,category,notes,duration,exercises,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)");
    workouts.forEach(workout => insertWorkout.run(
      req.user.sub, workout.date, workout.name.trim().slice(0, 120), workout.category.trim().slice(0, 80),
      String(workout.notes || "").slice(0, 2000), Math.max(0, Math.min(86400, Number(workout.duration) || 0)),
      JSON.stringify(workout.exercises), now, now
    ));
    const insertCheckin = db.prepare("INSERT INTO fatigue_checkins (user_id,status,soreness,muscles,notes,created_at) VALUES (?,?,?,?,?,?)");
    checkins.forEach(item => insertCheckin.run(
      req.user.sub, item.status, String(item.soreness || "").slice(0, 40),
      JSON.stringify(Array.isArray(item.muscles) ? item.muscles : []), String(item.notes || "").slice(0, 1000), now
    ));
    const insertExercise = db.prepare("INSERT INTO custom_exercises (user_id,name,category,measurement,muscles,description) VALUES (?,?,?,?,?,?)");
    customExercises.forEach(item => insertExercise.run(
      req.user.sub, item.name.trim().slice(0, 120), String(item.category || "Custom").slice(0, 80),
      String(item.measurement || "repetitions").slice(0, 80), JSON.stringify(item.muscles), String(item.description || "").slice(0, 1000)
    ));
    const insertMessage = db.prepare("INSERT INTO ai_messages (user_id,role,content,created_at) VALUES (?,?,?,?)");
    messages.forEach(item => insertMessage.run(req.user.sub, item.role, item.content.slice(0, 4000), now));
    if (backup.trainingPlan) {
      db.prepare(`INSERT INTO training_plans (user_id,plan_json,created_at,updated_at) VALUES (?,?,?,?)
        ON CONFLICT(user_id) DO UPDATE SET plan_json=excluded.plan_json,updated_at=excluded.updated_at`)
        .run(req.user.sub, JSON.stringify(backup.trainingPlan), now, now);
    }
    return { workouts: workouts.length, fatigueCheckins: checkins.length, customExercises: customExercises.length, aiMessages: messages.length };
  });
  res.status(201).json({ message: "Backup imported without removing existing data.", imported: importData() });
});

router.delete("/", (req, res) => {
  db.prepare("DELETE FROM users WHERE id=?").run(req.user.sub);
  res.json({ message: "Account cleared." });
});

module.exports = router;
