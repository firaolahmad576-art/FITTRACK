const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { getExerciseLibrary } = require("../services/training-plan");
const router = express.Router();
router.use(authenticate);

router.get("/library", (req, res) => {
  res.json(getExerciseLibrary());
});

router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM custom_exercises WHERE user_id=? ORDER BY name").all(req.user.sub);
  res.json(rows.map(row => ({ ...row, muscles: JSON.parse(row.muscles || "[]") })));
});

router.post("/", (req, res) => {
  if (!req.body.name || !req.body.category || !req.body.measurement) return res.status(400).json({ error: "Name, category, and measurement are required." });
  const result = db.prepare("INSERT INTO custom_exercises (user_id,name,category,measurement,muscles,description) VALUES (?,?,?,?,?,?)")
    .run(req.user.sub, req.body.name, req.body.category, req.body.measurement, JSON.stringify(req.body.muscles || []), req.body.description || "");
  res.status(201).json({ id: result.lastInsertRowid, ...req.body });
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM custom_exercises WHERE id=? AND user_id=?").get(req.params.id, req.user.sub);
  if (!existing) return res.status(404).json({ error: "Exercise not found." });
  db.prepare("UPDATE custom_exercises SET name=?,category=?,measurement=?,muscles=?,description=? WHERE id=?").run(
    req.body.name || existing.name, req.body.category || existing.category, req.body.measurement || existing.measurement,
    JSON.stringify(req.body.muscles || JSON.parse(existing.muscles)), req.body.description ?? existing.description, existing.id
  );
  res.json({ message: "Exercise updated." });
});

router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM custom_exercises WHERE id=? AND user_id=?").run(req.params.id, req.user.sub);
  if (!result.changes) return res.status(404).json({ error: "Exercise not found." });
  res.json({ message: "Exercise deleted." });
});

module.exports = router;
