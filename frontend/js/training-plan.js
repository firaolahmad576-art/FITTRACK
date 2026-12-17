(() => {
  const scheduleHost = document.querySelector("#plan-schedule");
  const message = document.querySelector("#plan-message");
  let plan;

  async function load() {
    message.textContent = "";
    scheduleHost.innerHTML = '<div class="empty-state">Loading your plan…</div>';
    try {
      const result = await FitTrackAPI.plan();
      plan = result.plan || (await FitTrackAPI.generatePlan()).plan;
      render();
    } catch (error) {
      scheduleHost.innerHTML = "";
      message.textContent = error.message;
    }
  }

  function render() {
    const language = FitTrackI18n.getLanguage();
    const start = formatDate(plan.startDate, language);
    const end = formatDate(plan.endDate, language);
    const exerciseCount = plan.schedule.reduce((total, day) => total + (day.workout?.exercises.length || 0), 0);
    const plannedWeekdays = plan.schedule.filter(day => !day.restDay).map(day => day.workout.weekday);
    document.querySelector("#plan-date-range").textContent = `${start} – ${end}`;
    document.querySelector("#plan-overview").innerHTML = `
      <div><p class="eyebrow">YOUR CURRENT PLAN</p><h2>${plan.trainingDays} training days · ${plan.restDays} recovery days</h2>
      <p class="muted">${escapeHTML(plan.preferences.fitnessLevel)} · ${plan.preferences.training.map(escapeHTML).join(", ")} · ${plan.preferences.sessionMinutes} min sessions</p>
      <p><strong>Goal:</strong> ${plan.preferences.goals.map(escapeHTML).join(", ")}</p>
      <p><strong>Equipment considered:</strong> ${plan.preferences.equipment.map(escapeHTML).join(", ")}</p>
      <p><strong>Weekly structure:</strong> ${plannedWeekdays.map(escapeHTML).join(" · ") || "No sessions fit the current preferences"} · ${exerciseCount} planned exercise slots</p></div>
      ${plan.recoveryNote ? `<p class="plan-recovery-note">${escapeHTML(plan.recoveryNote)}</p>` : ""}
      <a class="button secondary" href="/pages/onboarding.html?edit=1">Update preferences</a>`;
    scheduleHost.innerHTML = plan.schedule.map(day => {
      const date = formatDate(day.date, language, { weekday: "long", month: "short", day: "numeric" });
      if (day.restDay) {
        return `<article class="card plan-day rest-day"><div class="plan-day-heading"><div><p class="muted">${date}</p><h2>${escapeHTML(day.title)}</h2></div><span class="tag">Recovery</span></div><p class="muted">No scheduled training. Rest is part of a balanced plan.</p></article>`;
      }
      const workout = day.workout;
      return `<article class="card plan-day"><div class="plan-day-heading"><div><p class="muted">${date}</p><h2>${escapeHTML(workout.name)}</h2></div><span class="tag orange">${escapeHTML(workout.category)}</span></div>
        <p class="muted">${workout.estimatedMinutes} min · ${workout.exercises.length} exercises</p>
        <p class="plan-muscles">${workout.targetMuscles.map(escapeHTML).join(" · ")}</p>
        <details><summary>View exercises</summary><ol>${workout.exercises.map(exercise => {
          const dose = exercise.duration
            ? `${exercise.sets} sets × ${exercise.duration}s hold`
            : `${exercise.sets} sets × ${escapeHTML(exercise.reps)} reps`;
          return `<li><strong>${escapeHTML(exercise.exerciseName)}</strong><span>${dose} · ${exercise.restSeconds}s rest</span><p>${escapeHTML(exercise.instructions)}</p></li>`;
        }).join("")}</ol></details>
        <a class="button primary" href="/pages/workouts.html?planDate=${encodeURIComponent(day.date)}">Start workout</a></article>`;
    }).join("");
  }

  function formatDate(value, language, options = { month: "short", day: "numeric" }) {
    return new Intl.DateTimeFormat(language, options).format(new Date(`${value}T12:00:00`));
  }

  function escapeHTML(value) {
    const element = document.createElement("span");
    element.textContent = value == null ? "" : value;
    return element.innerHTML;
  }

  document.querySelector("#regenerate-plan").addEventListener("click", async () => {
    if (!confirm("Regenerate your current week using your saved preferences and recent activity?")) return;
    try {
      plan = (await FitTrackAPI.generatePlan()).plan;
      render();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  load();
})();
