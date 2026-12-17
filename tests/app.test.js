const test = require("node:test");
const assert = require("node:assert");
const request = require("supertest");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
process.env.DATABASE_PATH = path.join(__dirname, "fittrack-test.db");
process.env.JWT_SECRET = "test-secret";
const db = require("../backend/config/database");
const app = require("../backend/server");
const { generateTrainingPlan } = require("../backend/services/training-plan");

test.after(() => {
  db.close();
  for (const file of ["fittrack-test.db", "fittrack-test.db-shm", "fittrack-test.db-wal"]) {
    const full = path.join(__dirname, file);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  }
});

test("exercise library entries render local animated demos in all supported languages", () => {
  const browserWindow = {};
  const demoSource = fs.readFileSync(path.join(__dirname, "../frontend/assets/exercises/exercise-demos.js"), "utf8");
  vm.runInNewContext(demoSource, { window: browserWindow });
  const { getExerciseLibrary } = require("../backend/services/training-plan");
  const library = getExerciseLibrary();
  for (const language of ["it", "en", "es", "fr", "de"]) {
    for (const exercise of library) {
      const markup = browserWindow.FitTrackDemos.render(exercise, language);
      assert.match(markup, /<svg class="exercise-demo-svg"/, `${exercise.name} should have a rendered demo in ${language}`);
      assert.match(markup, /data-exercise-demo/, `${exercise.name} should have playback controls`);
    }
  }
  assert.match(browserWindow.FitTrackDemos.render({ name: "Custom exercise" }), /demo-missing/);
});

test("plan generation keeps the selected weekly target when few preferred days are selected", () => {
  const now = new Date(2030, 11, 15, 12);
  const plan = generateTrainingPlan({
    fitnessLevel: "Beginner",
    training: ["General fitness"],
    goals: ["Mobility"],
    daysPerWeek: 3,
    sessionMinutes: 45,
    equipment: ["No equipment"],
    preferredDays: [(now.getDay() + 1) % 7]
  }, [], [{
    status: "Very fatigued",
    created_at: new Date(now.getTime() - 60 * 60 * 1000).toISOString()
  }], now);
  assert.equal(plan.trainingDays, 3);
  assert.equal(plan.schedule[0].title, "Recovery day");
  assert.equal(plan.schedule.filter(day => !day.restDay).length, 3);
  assert.ok(plan.schedule.some(day => !day.restDay && day.workout.weekday === [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
  ][(now.getDay() + 1) % 7]));
});

test("homepage and API validation", async () => {
  const home = await request(app).get("/");
  assert.equal(home.status, 200);
  const register = await request(app).post("/api/auth/register").send({});
  assert.equal(register.status, 400);
});

test("onboarding keeps the language chosen before registration", async () => {
  const email = `language-${Date.now()}@example.com`;
  const registered = await request(app).post("/api/auth/register").send({
    email, password: "password123", name: "Language User", language: "fr"
  });
  assert.equal(registered.status, 201);
  const authorization = { Authorization: `Bearer ${registered.body.token}` };
  const saved = await request(app).put("/api/user/onboarding").set(authorization).send({
    preferences: { training: ["General fitness"], goals: ["Mobility"], daysPerWeek: 3 }
  });
  assert.equal(saved.status, 200);
  const profile = await request(app).get("/api/auth/me").set(authorization);
  assert.equal(profile.body.user.preferences.language, "fr");
});

test("register, add workout, list, and delete", async () => {
  const email = `test-${Date.now()}@example.com`;
  const registered = await request(app).post("/api/auth/register").send({ email, password: "password123", name: "Test User" });
  assert.equal(registered.status, 201);
  const token = registered.body.token;
  const created = await request(app).post("/api/workouts").set("Authorization", `Bearer ${token}`).send({
    date: "2026-12-14", name: "Test session", category: "Gym",
    duration: 1800, exercises: [{ exerciseName: "Bench press", sets: "3", reps: "8", weight: "60" }]
  });
  assert.equal(created.status, 201);
  const workouts = await request(app).get("/api/workouts").set("Authorization", `Bearer ${token}`);
  assert.equal(workouts.status, 200);
  assert.equal(workouts.body.length, 1);
  const deleted = await request(app).delete(`/api/workouts/${created.body.id}`).set("Authorization", `Bearer ${token}`);
  assert.equal(deleted.status, 200);
});

test("recovery uses the latest completed set volume and isolates check-ins by account", async () => {
  const first = await request(app).post("/api/auth/register").send({
    email: `recovery-${Date.now()}@example.com`, password: "password123", name: "Recovery User"
  });
  assert.equal(first.status, 201);
  const firstAuth = { Authorization: `Bearer ${first.body.token}` };
  const oldDate = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  await request(app).post("/api/workouts").set(firstAuth).send({
    date: oldDate, name: "Older high-volume session", category: "Gym",
    exercises: [{ exerciseName: "Push-up", muscles: ["Chest"], completedSets: 20, reps: 15, weight: 20 }]
  });
  await request(app).post("/api/workouts").set(firstAuth).send({
    date: today, name: "Latest session", category: "Gym",
    exercises: [{
      exerciseName: "Push-up", muscles: ["Chest"], completedSets: 1,
      setLogs: [{ set: 1, reps: 5, weight: 0, duration: 0, completed: true }]
    }]
  });

  const beforeCheckin = await request(app).get("/api/recovery").set(firstAuth);
  assert.equal(beforeCheckin.status, 200);
  const chest = beforeCheckin.body.recovery.find(item => item.muscle === "Chest");
  assert.equal(chest.totalSets, 1);
  assert.equal(chest.volume, 5);
  assert.equal(chest.expectedRecoveryHours, 24);

  await request(app).post("/api/recovery/check-in").set(firstAuth).send({
    status: "Very fatigued", soreness: "High", muscles: ["Chest"]
  });
  const afterCheckin = await request(app).get("/api/recovery").set(firstAuth);
  assert.equal(afterCheckin.body.recovery.find(item => item.muscle === "Chest").status, "fatigued");

  const second = await request(app).post("/api/auth/register").send({
    email: `recovery-other-${Date.now()}@example.com`, password: "password123", name: "Other User"
  });
  const secondAuth = { Authorization: `Bearer ${second.body.token}` };
  const otherRecovery = await request(app).get("/api/recovery").set(secondAuth);
  assert.deepEqual(otherRecovery.body.checkins, []);
  assert.equal(otherRecovery.body.recovery.find(item => item.muscle === "Chest").lastTrained, null);
});

test("JSON import appends to existing workouts and preserves the existing record", async () => {
  const registered = await request(app).post("/api/auth/register").send({
    email: `backup-${Date.now()}@example.com`, password: "password123", name: "Backup User"
  });
  const authorization = { Authorization: `Bearer ${registered.body.token}` };
  await request(app).post("/api/workouts").set(authorization).send({
    date: "2026-12-10", name: "Existing workout", category: "Gym",
    exercises: [{ exerciseName: "Bench press", sets: 2, reps: 8, weight: 40 }]
  });
  const imported = await request(app).post("/api/user/import").set(authorization).send({
    version: 1,
    workouts: [{
      date: "2026-12-11", name: "Imported workout", category: "Home workouts",
      duration: 1200, exercises: [{ exerciseName: "Squat", sets: 3, reps: 10 }]
    }],
    fatigueCheckins: [],
    customExercises: [],
    aiMessages: []
  });
  assert.equal(imported.status, 201);
  const exported = await request(app).get("/api/user/export").set(authorization);
  assert.deepEqual(exported.body.workouts.map(workout => workout.name).sort(), ["Existing workout", "Imported workout"]);
});

test("adaptive recovery recommendations change the saved plan only after acceptance", async () => {
  const registered = await request(app).post("/api/auth/register").send({
    email: `adaptive-${Date.now()}@example.com`, password: "password123", name: "Adaptive User"
  });
  const authorization = { Authorization: `Bearer ${registered.body.token}` };
  await request(app).post("/api/recovery/check-in").set(authorization).send({
    status: "Very fatigued", soreness: "High", muscles: ["Chest"]
  });

  const before = await request(app).get("/api/plans").set(authorization);
  assert.equal(before.body.plan, null);
  const suggested = await request(app).get("/api/plans/adaptive").set(authorization);
  assert.equal(suggested.body.recommendation.type, "recovery");
  const accepted = await request(app).post("/api/plans/adaptive/decision").set(authorization).send({
    recommendationId: suggested.body.recommendation.id, action: "accepted"
  });
  assert.equal(accepted.status, 200);
  assert.ok(accepted.body.plan);
  const saved = await request(app).get("/api/plans").set(authorization);
  assert.deepEqual(saved.body.plan, accepted.body.plan);
});

test("onboarding generates and isolates personalized training plans", async () => {
  const firstUser = await request(app).post("/api/auth/register").send({
    email: `plan-${Date.now()}@example.com`, password: "password123", name: "Plan User"
  });
  assert.equal(firstUser.status, 201);
  const firstToken = firstUser.body.token;
  const authorization = { Authorization: `Bearer ${firstToken}` };
  const preferences = {
    fitnessLevel: "Intermediate",
    training: ["Gym"],
    goals: ["Strength"],
    daysPerWeek: 3,
    sessionMinutes: 45,
    equipment: ["Dumbbells"],
    language: "en"
  };
  const saved = await request(app).put("/api/user/onboarding").set(authorization).send({ preferences });
  assert.equal(saved.status, 200);
  await request(app).post("/api/recovery/check-in").set(authorization).send({ status: "Very fatigued", soreness: "High" });

  const generated = await request(app).post("/api/plans/generate").set(authorization).send({});
  assert.equal(generated.status, 201);
  assert.equal(generated.body.plan.schedule.length, 7);
  assert.equal(generated.body.plan.trainingDays, 3);
  assert.equal(generated.body.plan.schedule[0].restDay, true);
  assert.ok(generated.body.plan.recoveryNote);
  const plannedExercises = generated.body.plan.schedule
    .filter(day => !day.restDay)
    .flatMap(day => day.workout.exercises);
  assert.ok(plannedExercises.length > 0);
  assert.ok(plannedExercises.every(exercise => exercise.equipment.length === 0 || exercise.equipment.includes("Dumbbells")));
  assert.ok(plannedExercises.every(exercise => exercise.sets === 3));

  const stored = await request(app).get("/api/plans").set(authorization);
  assert.deepEqual(stored.body.plan, generated.body.plan);

  const library = await request(app).get("/api/exercises/library").set(authorization);
  assert.equal(library.status, 200);
  assert.ok(library.body.length >= 20);
  assert.ok(library.body.every(exercise => exercise.name && exercise.instructions && exercise.muscles.length));

  const secondUser = await request(app).post("/api/auth/register").send({
    email: `other-${Date.now()}@example.com`, password: "password123", name: "Other User"
  });
  assert.equal(secondUser.status, 201);
  const secondAuthorization = { Authorization: `Bearer ${secondUser.body.token}` };
  const otherPlan = await request(app).get("/api/plans").set(secondAuthorization);
  assert.equal(otherPlan.body.plan, null);
  const defaultPlan = await request(app).post("/api/plans/generate").set(secondAuthorization).send({});
  assert.equal(defaultPlan.status, 201);
  const defaultWorkout = defaultPlan.body.plan.schedule.find(day => !day.restDay).workout;
  assert.equal(defaultWorkout.category, "General fitness");
  assert.ok(defaultWorkout.exercises.every(exercise => exercise.equipment.length === 0));
});

test("AI coach uses saved language, workout data, plan, and recovery without inventing sessions", async () => {
  const previousApiKey = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    const email = `coach-${Date.now()}@example.com`;
    const registered = await request(app).post("/api/auth/register").send({
      email, password: "password123", name: "Coach User"
    });
    assert.equal(registered.status, 201);
    const authorization = { Authorization: `Bearer ${registered.body.token}` };
    const settings = await request(app).put("/api/user/settings").set(authorization).send({ language: "de" });
    assert.equal(settings.status, 200);
    const login = await request(app).post("/api/auth/login").send({ email, password: "password123" });
    assert.equal(login.status, 200);
    assert.equal(login.body.user.preferences.language, "de");

    const today = new Date().toISOString().slice(0, 10);
    const workout = await request(app).post("/api/workouts").set(authorization).send({
      date: today, name: "Saved test session", category: "General fitness",
      exercises: [{ exerciseName: "Push-up", sets: 2, reps: 8 }]
    });
    assert.equal(workout.status, 201);

    const planResponse = await request(app).post("/api/plans/generate").set(authorization).send({});
    assert.equal(planResponse.status, 201);
    const plannedDay = planResponse.body.plan.schedule.find(day => day.date === today);

    const progress = await request(app).post("/api/ai/chat").set(authorization).send({ message: "How is my consistency?" });
    assert.equal(progress.status, 200);
    assert.match(progress.body.reply, /Workout|Workouts/);
    assert.match(progress.body.warning, /KI-API-Schlüssel/);
    assert.equal(progress.body.aiConfigured, false);

    const suggestion = await request(app).post("/api/ai/chat").set(authorization).send({ message: "Suggest a workout for today" });
    assert.equal(suggestion.status, 200);
    assert.ok(suggestion.body.reply.includes(plannedDay.restDay ? plannedDay.title : plannedDay.workout.name));

    await request(app).post("/api/recovery/check-in").set(authorization).send({
      status: "Very fatigued", soreness: "High", muscles: ["Chest"]
    });
    const recovery = await request(app).post("/api/ai/chat").set(authorization).send({ message: "How is my recovery?" });
    assert.equal(recovery.status, 200);
    assert.ok(recovery.body.reply.includes("Very fatigued"));
    assert.ok(recovery.body.reply.includes("Chest"));
  } finally {
    if (previousApiKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousApiKey;
  }
});
