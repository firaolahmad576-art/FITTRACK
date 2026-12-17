const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { validateBody } = require("../middleware/validation");

const router = express.Router();
const secret = () => process.env.JWT_SECRET || "development-only-secret";
const LANGUAGES = new Set(["it", "en", "es", "fr", "de"]);

router.post("/register", validateBody(["email", "password", "name"]), async (req, res) => {
  const email = String(req.body.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (String(req.body.password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) return res.status(409).json({ error: "An account with this email already exists." });
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const language = LANGUAGES.has(req.body.language) ? req.body.language : "it";
  const result = db.prepare("INSERT INTO users (email,password_hash,name,preferences,created_at) VALUES (?,?,?,?,?)")
    .run(email, passwordHash, String(req.body.name).trim(), JSON.stringify({ language }), new Date().toISOString());
  const token = jwt.sign({ sub: result.lastInsertRowid, email }, secret(), { expiresIn: "7d" });
  res.status(201).json({ token, user: { id: result.lastInsertRowid, email, name: req.body.name, preferences: { language }, onboarding_complete: 0 } });
});

router.post("/login", validateBody(["email", "password"]), async (req, res) => {
  const email = String(req.body.email).trim().toLowerCase();
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const token = jwt.sign({ sub: user.id, email: user.email }, secret(), { expiresIn: "7d" });
  res.json({ token, user: publicUser(user) });
});

router.get("/me", authenticate, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.sub);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: publicUser(user) });
});

router.post("/forgot-password", validateBody(["email"]), (req, res) => {
  res.json({ message: "If an account exists for this email, password reset instructions will be sent." });
});

function publicUser(user) {
  return {
    id: user.id, email: user.email, name: user.name,
    preferences: JSON.parse(user.preferences || "{}"),
    settings: JSON.parse(user.settings || "{}"),
    onboarding_complete: Boolean(user.onboarding_complete)
  };
}

module.exports = router;
