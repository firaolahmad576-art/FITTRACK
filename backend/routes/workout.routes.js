const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const router = express.Router();
router.use(authenticate);

router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM workouts WHERE user_id=? ORDER BY date DESC, id DESC").all(req.user.sub);
  res.json(rows.map(rowFromDb));
});

router.post("/", (req, res) => {
  if (!req.body.date || !req.body.name || !req.body.category) return res.status(400).json({ error: "Date, name, and category are required." });
  if (!Array.isArray(req.body.exercises) || req.body.exercises.length === 0) return res.status(400).json({ error: "Add at least one exercise." });
  const now = new Date().toISOString();
  const result = db.prepare("INSERT INTO workouts (user_id,date,name,category,notes,duration,exercises,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .run(req.user.sub, req.body.date, String(req.body.name).trim(), req.body.category, req.body.notes || "", Number(req.body.duration) || 0, JSON.stringify(req.body.exercises), now, now);
  res.status(201).json(rowFromDb(db.prepare("SELECT * FROM workouts WHERE id=?").get(result.lastInsertRowid)));
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM workouts WHERE id=? AND user_id=?").get(req.params.id, req.user.sub);
  if (!existing) return res.status(404).json({ error: "Workout not found." });
  db.prepare("UPDATE workouts SET date=?,name=?,category=?,notes=?,duration=?,exercises=?,updated_at=? WHERE id=?").run(
    req.body.date || existing.date, req.body.name || existing.name, req.body.category || existing.category,
    req.body.notes ?? existing.notes, Number(req.body.duration) || existing.duration,
    JSON.stringify(req.body.exercises || JSON.parse(existing.exercises)), new Date().toISOString(), existing.id
  );
  res.json(rowFromDb(db.prepare("SELECT * FROM workouts WHERE id=?").get(existing.id)));
});

router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM workouts WHERE id=? AND user_id=?").run(req.params.id, req.user.sub);
  if (!result.changes) return res.status(404).json({ error: "Workout not found." });
  res.json({ message: "Workout deleted." });
});

function rowFromDb(row) {
  return { ...row, exercises: JSON.parse(row.exercises || "[]") };
}

module.exports = router;
