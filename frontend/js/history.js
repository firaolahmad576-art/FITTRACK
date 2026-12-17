let workouts = [];
const host = document.querySelector("#history");
const errorHost = document.querySelector("#history-error");

async function load() {
  errorHost.textContent = "";
  try {
    workouts = await FitTrackAPI.workouts();
    render();
  } catch (error) {
    host.replaceChildren();
    errorHost.textContent = error.message;
  }
}

function render() {
  const search = document.querySelector("#history-search").value.trim().toLocaleLowerCase();
  const category = document.querySelector("#history-filter").value;
  const period = document.querySelector("#history-period").value;
  const filtered = workouts.filter(workout =>
    (!category || workout.category === category) &&
    isInPeriod(workout.date, period) &&
    (!search || `${workout.name} ${workout.exercises.map(item => item.exerciseName || item.name || "").join(" ")}`.toLocaleLowerCase().includes(search))
  );
  if (!filtered.length) {
    host.innerHTML = '<div class="empty-state"><strong>No workouts found</strong><a class="button primary" href="/pages/workouts.html">Add workout</a></div>';
    return;
  }
  host.innerHTML = `<table class="data-table"><thead><tr><th>Date</th><th>Workout</th><th>Category</th><th>Exercises</th><th>Duration</th><th>Details</th><th>Actions</th></tr></thead><tbody>${filtered.map(workout => `
    <tr>
      <td>${escapeHTML(FitTrackUtils.formatDate(workout.date))}</td>
      <td><strong>${escapeHTML(workout.name)}</strong></td>
      <td>${escapeHTML(workout.category)}</td>
      <td>${workout.exercises.length}</td>
      <td>${Math.round(workout.duration / 60)} min</td>
      <td><details><summary>View sets</summary><ul>${workout.exercises.map(exerciseDetails).join("")}</ul></details></td>
      <td><button class="text-button edit-workout" data-id="${Number(workout.id)}">Edit</button> <button class="text-button delete-workout" data-id="${Number(workout.id)}">Delete</button></td>
    </tr>`).join("")}</tbody></table>`;
  bindActions();
}

function isInPeriod(value, period) {
  if (period === "all") return true;
  const workoutDate = new Date(`${value}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const days = Number(period);
  const start = new Date(today);
  start.setDate(start.getDate() - days + 1);
  return workoutDate >= start && workoutDate <= today;
}

function exerciseDetails(exercise) {
  const name = escapeHTML(exercise.exerciseName || exercise.name || "Exercise");
  if (Array.isArray(exercise.setLogs)) {
    const logs = exercise.setLogs.filter(set => set.completed);
    if (logs.length) {
      return `<li><strong>${name}</strong><ol>${logs.map(set => {
        const dose = set.duration
          ? `${Number(set.duration)} sec`
          : `${Number(set.reps) || 0} reps${set.weight ? ` · ${Number(set.weight)} load` : ""}`;
        return `<li>Set ${Number(set.set)}: ${dose}</li>`;
      }).join("")}</ol></li>`;
    }
  }
  const dose = exercise.duration
    ? `${Number(exercise.completedSets ?? exercise.sets) || 0} sets · ${Number(exercise.duration) || 0} sec`
    : `${Number(exercise.completedSets ?? exercise.sets) || 0} sets · ${Number(exercise.reps) || 0} reps${exercise.weight ? ` · ${Number(exercise.weight)} load` : ""}`;
  return `<li><strong>${name}</strong> — ${dose}</li>`;
}

function bindActions() {
  document.querySelectorAll(".delete-workout").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Delete this workout?")) return;
      button.disabled = true;
      try {
        await FitTrackAPI.request(`/workouts/${button.dataset.id}`, { method: "DELETE" });
        await load();
      } catch (error) {
        errorHost.textContent = error.message;
        button.disabled = false;
      }
    });
  });
  document.querySelectorAll(".edit-workout").forEach(button => {
    button.addEventListener("click", async () => {
      const workout = workouts.find(item => item.id === Number(button.dataset.id));
      const name = prompt("Workout name", workout.name);
      if (!name || name === workout.name) return;
      button.disabled = true;
      try {
        await FitTrackAPI.request(`/workouts/${workout.id}`, {
          method: "PUT",
          body: JSON.stringify({ ...workout, name })
        });
        await load();
      } catch (error) {
        errorHost.textContent = error.message;
        button.disabled = false;
      }
    });
  });
}

function escapeHTML(value) {
  const element = document.createElement("span");
  element.textContent = value == null ? "" : value;
  return element.innerHTML;
}

document.querySelector("#history-search").addEventListener("input", render);
document.querySelector("#history-filter").addEventListener("change", render);
document.querySelector("#history-period").addEventListener("change", render);
load();
