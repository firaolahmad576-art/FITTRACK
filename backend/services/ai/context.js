const db = require("../../config/database");

function buildUserContext(userId) {
  const user = db.prepare("SELECT name,preferences,settings FROM users WHERE id=?").get(userId);
  const workouts = db.prepare("SELECT date,name,category,duration,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC LIMIT 100").all(userId);
  const recentWorkoutCount = db.prepare("SELECT COUNT(*) AS count FROM workouts WHERE user_id=? AND date>=? AND date<=?")
    .get(userId, new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), new Date().toISOString().slice(0, 10)).count;
  const customExercises = db.prepare("SELECT name,category,measurement,muscles,description FROM custom_exercises WHERE user_id=? ORDER BY id").all(userId)
    .map(item => ({ ...item, muscles: JSON.parse(item.muscles || "[]") }));
  const checkins = db.prepare("SELECT status,soreness,muscles,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 5").all(userId)
    .map(item => ({ ...item, muscles: JSON.parse(item.muscles || "[]") }));
  const savedPlan = db.prepare("SELECT plan_json FROM training_plans WHERE user_id=?").get(userId);
  return {
    name: user?.name || "",
    preferences: user ? JSON.parse(user.preferences || "{}") : {},
    workouts: workouts.map(w => ({ ...w, exercises: JSON.parse(w.exercises || "[]") })),
    recentWorkoutCount,
    customExercises,
    fatigueCheckins: checkins,
    plan: savedPlan ? JSON.parse(savedPlan.plan_json) : null
  };
}

module.exports = { buildUserContext };
