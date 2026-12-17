require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/user", require("./routes/user.routes"));
app.use("/api/workouts", require("./routes/workout.routes"));
app.use("/api/plans", require("./routes/plan.routes"));
app.use("/api/exercises", require("./routes/exercise.routes"));
app.use("/api/recovery", require("./routes/recovery.routes"));
app.use("/api/ai", require("./routes/ai.routes"));

app.use(express.static(path.join(__dirname, "../frontend")));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`FITTRACK running at http://localhost:${port}`));
}

module.exports = app;
