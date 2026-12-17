const periodSelect = document.querySelector("#period");

async function render() {
  const allWorkouts = await FitTrackAPI.workouts();
  const period = periodSelect.value;
  const selectedWorkouts = allWorkouts.filter(workout => isInPeriod(workout.date, period));
  const totals = FitTrackUtils.totals(selectedWorkouts);
  const streak = FitTrackUtils.streak(allWorkouts);
  const sets = selectedWorkouts.reduce((sum, workout) =>
    sum + workout.exercises.reduce((total, exercise) => total + completedSetCount(exercise), 0), 0);
  const muscles = new Set(selectedWorkouts.flatMap(workout =>
    workout.exercises.flatMap(exercise => Array.isArray(exercise.muscles) ? exercise.muscles : [])));

  renderStats([
    ["Workouts", totals.workouts],
    ["Active days", totals.activeDays],
    ["Exercises", totals.exercises],
    ["Completed sets", sets],
    ["Repetitions", totals.reps],
    ["Training minutes", Math.round(totals.duration / 60)],
    ["Current streak", `${streak.current} days`],
    ["Longest streak", `${streak.longest} days`],
    ["Muscle groups trained", muscles.size]
  ]);
  renderCategories(selectedWorkouts);
  renderExercises(selectedWorkouts);
  renderLoads(allWorkouts);
}

function isInPeriod(value, period) {
  const workoutDate = new Date(`${value}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  if (workoutDate > today) return false;
  const start = new Date(today);
  if (period === "week") start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  else if (period === "month") start.setDate(1);
  else if (period === "year") start.setMonth(0, 1);
  else return true;
  return workoutDate >= start;
}

function completedSetCount(exercise) {
  if (Array.isArray(exercise.setLogs)) return exercise.setLogs.filter(set => set.completed).length;
  return Math.max(0, Number(exercise.completedSets ?? exercise.sets) || 0);
}

function renderStats(entries) {
  const host = document.querySelector("#stats");
  host.replaceChildren(...entries.map(([label, value]) => {
    const card = document.createElement("article");
    card.className = "card stat-card";
    const caption = document.createElement("span");
    caption.textContent = label;
    const total = document.createElement("strong");
    total.textContent = value;
    card.append(caption, total);
    return card;
  }));
}

function renderCategories(workouts) {
  const counts = new Map();
  workouts.forEach(workout => counts.set(workout.category, (counts.get(workout.category) || 0) + 1));
  const host = document.querySelector("#categories");
  if (!counts.size) {
    host.innerHTML = '<div class="empty-state">No category data yet.</div>';
    return;
  }
  host.replaceChildren(...[...counts.entries()].map(([name, count]) => {
    const row = document.createElement("div");
    row.className = "recent-row";
    const category = document.createElement("strong");
    category.textContent = name;
    const badge = document.createElement("span");
    badge.className = "tag orange";
    badge.textContent = count;
    row.append(category, badge);
    return row;
  }));
}

function renderExercises(workouts) {
  const counts = new Map();
  workouts.forEach(workout => workout.exercises.forEach(exercise => {
    const name = exercise.exerciseName || exercise.name || "Exercise";
    counts.set(name, (counts.get(name) || 0) + completedSetCount(exercise));
  }));
  const host = document.querySelector("#exercises");
  if (!counts.size) {
    host.innerHTML = '<div class="empty-state">No exercise data yet.</div>';
    return;
  }
  host.replaceChildren(...[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => {
    const row = document.createElement("div");
    row.className = "recent-row";
    const exerciseName = document.createElement("strong");
    exerciseName.textContent = name;
    const total = document.createElement("span");
    total.textContent = `${count} sets`;
    row.append(exerciseName, total);
    return row;
  }));
}

function renderLoads(workouts) {
  const exerciseLoads = new Map();
  workouts.forEach(workout => workout.exercises.forEach(exercise => {
    const name = exercise.exerciseName || exercise.name || "Exercise";
    const logs = Array.isArray(exercise.setLogs)
      ? exercise.setLogs.filter(set => set.completed).map(set => Number(set.weight) || 0)
      : [Number(exercise.weight) || 0];
    const maxLoad = Math.max(0, ...logs);
    if (!maxLoad) return;
    const history = exerciseLoads.get(name) || [];
    history.push({ date: workout.date, maxLoad });
    exerciseLoads.set(name, history);
  }));
  const host = document.querySelector("#loads");
  const rows = [...exerciseLoads.entries()]
    .map(([name, history]) => [name, history.sort((a, b) => a.date.localeCompare(b.date))])
    .filter(([, history]) => history.length > 1)
    .sort((a, b) => b[1][b[1].length - 1].date.localeCompare(a[1][a[1].length - 1].date))
    .slice(0, 8);
  if (!rows.length) {
    host.innerHTML = '<div class="empty-state">Record loads for an exercise in at least two sessions to compare them.</div>';
    return;
  }
  host.replaceChildren(...rows.map(([name, history]) => {
    const previous = history[history.length - 2];
    const latest = history[history.length - 1];
    const row = document.createElement("div");
    row.className = "recent-row";
    const label = document.createElement("strong");
    label.textContent = name;
    const detail = document.createElement("span");
    detail.textContent = `${previous.maxLoad} → ${latest.maxLoad}`;
    row.append(label, detail);
    return row;
  }));
}

periodSelect.addEventListener("change", () => {
  render().catch(showError);
});

function showError(error) {
  document.querySelector("#stats").textContent = error.message;
}

render().catch(showError);
