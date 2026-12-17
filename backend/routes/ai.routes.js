const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/authentication");
const { generateCoachReply } = require("../services/ai/coach");
const router = express.Router();
router.use(authenticate);

router.get("/history", (req, res) => {
  const messages = db.prepare("SELECT role,content,created_at FROM ai_messages WHERE user_id=? ORDER BY id ASC").all(req.user.sub);
  res.json({ messages });
});

router.post("/chat", async (req, res) => {
  const message = String(req.body.message || "").trim();
  if (!message) return res.status(400).json({ error: "Enter a message." });
  const now = new Date().toISOString();
  db.prepare("INSERT INTO ai_messages (user_id,role,content,created_at) VALUES (?,?,?,?)").run(req.user.sub, "user", message, now);
  const reply = await generateCoachReply(req.user.sub, message);
  db.prepare("INSERT INTO ai_messages (user_id,role,content,created_at) VALUES (?,?,?,?)").run(req.user.sub, "assistant", reply.text, new Date().toISOString());
  res.json({ reply: reply.text, aiConfigured: reply.aiConfigured, warning: reply.warning });
});

router.delete("/history", (req, res) => {
  db.prepare("DELETE FROM ai_messages WHERE user_id=?").run(req.user.sub);
  res.json({ message: "Conversation cleared." });
});

module.exports = router;
