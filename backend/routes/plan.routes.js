const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { generateTrainingPlan } = require("../services/training-plan");
const { getAdaptiveRecommendation } = require("../services/adaptive-coach");

const router = express.Router();
router.use(authenticate);

router.get("/adaptive", (req, res) => {
  const user = db.prepare("SELECT preferences FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  const preferences = JSON.parse(user.preferences || "{}");
  const workouts = db.prepare("SELECT date,name,category,duration,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC").all(req.user.sub);
  const checkin = db.prepare("SELECT status,soreness,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 1").get(req.user.sub);
  const result = getAdaptiveRecommendation({ userId: req.user.sub, preferences, workouts, checkin });
  const previous = result.recommendation && db.prepare(
    "SELECT action FROM adaptive_coach_decisions WHERE user_id=? AND recommendation_id=? ORDER BY id DESC LIMIT 1"
  ).get(req.user.sub, result.recommendation.id);
  if (previous) {
    result.decision = previous.action;
    result.recommendation = null;
    result.message = previous.action === "accepted" ? "You already accepted this recommendation." : "You already declined this recommendation.";
  }
  res.json(result);
});

router.post("/adaptive/decision", (req, res) => {
  const { recommendationId, action } = req.body;
  if (typeof recommendationId !== "string" || !/^[a-f0-9]{20}$/.test(recommendationId) ||
      !["accepted", "rejected"].includes(action)) {
    return res.status(400).json({ error: "A valid recommendation and decision are required." });
  }
  const user = db.prepare("SELECT preferences FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  let preferences = JSON.parse(user.preferences || "{}");
  const workouts = db.prepare("SELECT date,name,category,duration,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC").all(req.user.sub);
  const checkin = db.prepare("SELECT status,soreness,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 1").get(req.user.sub);
  const { recommendation } = getAdaptiveRecommendation({ userId: req.user.sub, preferences, workouts, checkin });
  if (!recommendation || recommendation.id !== recommendationId) {
    return res.status(409).json({ error: "This recommendation is no longer current. Refresh the page to review the latest activity." });
  }
  const previous = db.prepare("SELECT id FROM adaptive_coach_decisions WHERE user_id=? AND recommendation_id=?")
    .get(req.user.sub, recommendationId);
  if (previous) return res.status(409).json({ error: "A decision has already been saved for this recommendation." });

  const now = new Date().toISOString();
  const update = db.transaction(() => {
    if (action === "accepted" && recommendation.type === "adjust-frequency") {
      preferences = { ...preferences, daysPerWeek: recommendation.proposedDaysPerWeek };
      db.prepare("UPDATE users SET preferences=? WHERE id=?").run(JSON.stringify(preferences), req.user.sub);
    }
    db.prepare("INSERT INTO adaptive_coach_decisions (user_id,recommendation_id,action,recommendation_json,created_at) VALUES (?,?,?,?,?)")
      .run(req.user.sub, recommendationId, action, JSON.stringify(recommendation), now);
    let updatedPlan = null;
    if (action === "accepted") {
      const currentWorkouts = db.prepare("SELECT date,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC LIMIT 10").all(req.user.sub);
      const currentCheckins = db.prepare("SELECT status,soreness,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 1").all(req.user.sub);
      updatedPlan = generateTrainingPlan(preferences, currentWorkouts, currentCheckins);
      db.prepare(`INSERT INTO training_plans (user_id,plan_json,created_at,updated_at) VALUES (?,?,?,?)
        ON CONFLICT(user_id) DO UPDATE SET plan_json=excluded.plan_json,updated_at=excluded.updated_at`)
        .run(req.user.sub, JSON.stringify(updatedPlan), now, now);
    }
    return updatedPlan;
  });
  const plan = update();
  res.json({
    message: action === "accepted" ? "Recommendation accepted and saved." : "Recommendation declined and saved.",
    action,
    preferences,
    plan
  });
});

router.get("/", (req, res) => {
  const row = db.prepare("SELECT plan_json FROM training_plans WHERE user_id=?").get(req.user.sub);
  res.json({ plan: row ? JSON.parse(row.plan_json) : null });
});

router.post("/generate", (req, res) => {
  const user = db.prepare("SELECT preferences FROM users WHERE id=?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  const workouts = db.prepare("SELECT date,exercises FROM workouts WHERE user_id=? ORDER BY date DESC,id DESC LIMIT 10").all(req.user.sub);
  const checkins = db.prepare("SELECT status,soreness,created_at FROM fatigue_checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 1").all(req.user.sub);
  const plan = generateTrainingPlan(JSON.parse(user.preferences || "{}"), workouts, checkins);
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO training_plans (user_id,plan_json,created_at,updated_at)
    VALUES (?,?,?,?)
    ON CONFLICT(user_id) DO UPDATE SET plan_json=excluded.plan_json,updated_at=excluded.updated_at
  `).run(req.user.sub, JSON.stringify(plan), now, now);
  res.status(201).json({ plan });
});

module.exports = router;
