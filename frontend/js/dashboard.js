(() => {
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const escapeHTML = value => {
    const element = document.createElement("span");
    element.textContent = value == null ? "" : value;
    return element.innerHTML;
  };

  async function load() {
    try {
      const [workouts, user, planResult, recovery] = await Promise.all([
        FitTrackAPI.workouts(), FitTrackAPI.get(), FitTrackAPI.plan(), FitTrackAPI.recovery()
      ]);
      if (!user.user.onboarding_complete) {
        location.replace("/pages/onboarding.html");
        return;
      }
      const plan = planResult.plan || (await FitTrackAPI.generatePlan()).plan;
      render(workouts, user.user, plan, recovery.recovery);
    } catch (error) {
      document.querySelector("#today-workout").innerHTML = `<p class="form-error">${escapeHTML(error.message)}</p>`;
    }
  }

  function render(workouts, user, plan, recovery) {
    const now = new Date();
    const today = dateKey(now);
    const language = plan.preferences.language || "en";
    document.querySelector("#welcome").textContent = `Welcome back, ${user.name}`;
    document.querySelector("#today").textContent = new Intl.DateTimeFormat(language, { weekday: "long", month: "long", day: "numeric" }).format(now);
    document.querySelector("#fitness-level").textContent = `${plan.preferences.fitnessLevel} · ${plan.preferences.training.join(", ")}`;

    const day = plan.schedule.find(item => item.date === today);
    const completedToday = workouts.filter(workout => workout.date === today);
    renderToday(day, completedToday);
    renderStats(workouts);
    renderWeeklyActivity(workouts, now, language);
    renderRecent(workouts);
    renderUpcoming(plan, today, language);
    renderRecovery(recovery);
  }

  function renderToday(day, completed) {
    const host = document.querySelector("#today-workout");
    if (completed.length) {
      host.innerHTML = `<p class="eyebrow">TODAY · COMPLETED</p><h2>Nice work, ${escapeHTML(completed[0].name)} is logged.</h2><p class="muted">Your completed session is saved in your workout history.</p><a class="button secondary" href="/pages/history.html">View workout history</a>`;
      return;
    }
    if (!day || day.restDay) {
      host.innerHTML = `<p class="eyebrow">TODAY</p><h2>Rest and recover</h2><p class="muted">${day && day.title === "Recovery day" ? "Your recent check-in suggests prioritizing recovery today." : "A recovery day is built into your plan. Take it easy and return when you feel ready."}</p><a class="button secondary" href="/pages/training-plan.html">View my plan</a>`;
      return;
    }
    const workout = day.workout;
    host.innerHTML = `<p class="eyebrow">TODAY'S WORKOUT</p><div class="today-workout-content"><div><h2>${escapeHTML(workout.name)}</h2><p class="muted">${escapeHTML(workout.category)} · ${workout.targetMuscles.map(escapeHTML).join(" · ")}</p></div><div class="today-workout-meta"><span>${workout.exercises.length} exercises</span><span>${workout.estimatedMinutes} min</span></div></div><a class="button primary" href="/pages/workouts.html?planDate=${encodeURIComponent(day.date)}">Start workout</a>`;
  }

  function renderStats(workouts) {
    const totals = FitTrackUtils.totals(workouts);
    const streak = FitTrackUtils.streak(workouts);
    const stats = [
      ["Current streak", `${streak.current} days`],
      ["Longest streak", `${streak.longest} days`],
      ["Completed workouts", totals.workouts],
      ["Training time", `${Math.round(totals.duration / 60)} min`],
      ["Active days", totals.activeDays],
      ["Exercises completed", totals.exercises]
    ];
    document.querySelector("#stats").innerHTML = stats.map(([label, value]) => `<article class="card stat-card"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></article>`).join("");
  }

  function renderWeeklyActivity(workouts, now, language) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = dateKey(date);
      return {
        label: new Intl.DateTimeFormat(language, { weekday: "short" }).format(date),
        count: workouts.filter(workout => workout.date === key).length
      };
    });
    const max = Math.max(1, ...days.map(day => day.count));
    document.querySelector("#weekly-chart").innerHTML = days.map(day => `<div class="chart-bar" style="height:${day.count ? Math.max(18, (day.count / max) * 145) : 4}px"><span>${escapeHTML(day.label)}</span></div>`).join("");
  }

  function renderRecent(workouts) {
    const host = document.querySelector("#recent");
    host.innerHTML = workouts.length
      ? workouts.slice(0, 5).map(workout => `<div class="recent-row"><div><strong>${escapeHTML(workout.name)}</strong><div class="muted">${FitTrackUtils.formatDate(workout.date)}</div></div><span class="tag orange">${escapeHTML(workout.category)}</span></div>`).join("")
      : '<div class="empty-state"><strong>Your training history starts here</strong>Completed workouts will appear here.</div>';
  }

  function renderUpcoming(plan, today, language) {
    const upcoming = plan.schedule.filter(day => day.date > today && !day.restDay).slice(0, 3);
    const host = document.querySelector("#upcoming");
    host.innerHTML = upcoming.length
      ? upcoming.map(day => `<div class="recent-row"><div><strong>${escapeHTML(day.workout.name)}</strong><div class="muted">${new Intl.DateTimeFormat(language, { weekday: "short", month: "short", day: "numeric" }).format(new Date(`${day.date}T12:00:00`))}</div></div><span class="tag">${day.workout.estimatedMinutes} min</span></div>`).join("")
      : '<div class="empty-state">Your next plan week will be ready soon.</div>';
  }

  function renderRecovery(recovery) {
    const host = document.querySelector("#recovery-summary");
    const fatigued = recovery.filter(item => item.status === "fatigued");
    const recovering = recovery.filter(item => item.status === "recovering");
    if (fatigued.length) {
      host.textContent = `Fatigue reported: ${fatigued.map(item => item.muscle).join(", ")}. Choose rest or light activity if needed.`;
    } else if (recovering.length) {
      host.textContent = `${recovering.map(item => item.muscle).join(", ")} still have estimated recovery time remaining.`;
    } else if (recovery.some(item => item.lastTrained)) {
      host.textContent = "No current fatigue flag is recorded; tracked muscle groups are past their estimated recovery window.";
    } else {
      host.textContent = "Complete a workout to see recovery estimates based on your training.";
    }
  }

  load();
})();
