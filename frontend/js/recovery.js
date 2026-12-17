(() => {
  const statusHost = document.querySelector("#recovery-status");
  const suggestion = document.querySelector("#suggestion");
  const muscleDetail = document.querySelector("#muscle-detail");
  const formError = document.querySelector("#checkin-error");
  let recoveryByMuscle = new Map();
  let latestCheckin;

  async function load() {
    try {
      const data = await FitTrackAPI.recovery();
      latestCheckin = data.checkins[0];
      recoveryByMuscle = new Map(data.recovery.map(item => [item.muscle, item]));
      renderStatus(data.recovery);
      renderMap();
      renderSuggestion(data.recovery);
    } catch (error) {
      statusHost.textContent = error.message;
      suggestion.textContent = "Recovery information is currently unavailable.";
    }
  }

  function renderStatus(recovery) {
    if (!recovery.length) {
      statusHost.innerHTML = '<div class="empty-state">No workout recovery data yet. Complete and save a workout to see estimates.</div>';
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const item of recovery) {
      const row = document.createElement("div");
      row.className = "recent-row recovery-row";
      const details = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = item.muscle;
      const last = document.createElement("div");
      last.className = "muted";
      last.textContent = item.lastTrained ? `Last trained ${item.lastTrained} · ${item.totalSets} logged sets` : "No recent training";
      details.append(name, last);
      const state = document.createElement("span");
      state.className = `tag recovery-tag ${item.status}`;
      state.textContent = item.status === "fatigued"
        ? "Fatigue reported"
        : item.status === "recovering"
          ? `${item.remainingHours}h estimated`
          : item.status === "ready" ? "Recovered" : "Not trained";
      row.append(details, state);
      fragment.append(row);
    }
    statusHost.replaceChildren(fragment);
  }

  function renderMap() {
    document.querySelectorAll(".muscle-region").forEach(region => {
      const info = recoveryByMuscle.get(region.dataset.muscle);
      const status = info ? info.status : "untrained";
      region.dataset.status = status;
      region.setAttribute("aria-label", `${region.dataset.muscle}: ${status}`);
      region.setAttribute("title", `${region.dataset.muscle}: ${status}`);
      if (region.dataset.ready) return;
      region.dataset.ready = "true";
      region.addEventListener("click", () => selectMuscle(region.dataset.muscle));
      region.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectMuscle(region.dataset.muscle);
        }
      });
    });
  }

  function selectMuscle(muscle) {
    document.querySelectorAll(".muscle-region").forEach(region => {
      region.classList.toggle("selected", region.dataset.muscle === muscle);
    });
    const info = recoveryByMuscle.get(muscle);
    if (!info || !info.lastTrained) {
      muscleDetail.textContent = `${muscle}: no recent training recorded.`;
      return;
    }
    const statusText = info.status === "fatigued"
      ? "fatigue was reported"
      : info.status === "recovering"
        ? `about ${info.remainingHours} hours of estimated recovery remain`
        : "the estimated recovery window has passed";
    muscleDetail.textContent = `${muscle}: last trained ${info.lastTrained}; ${statusText}. ${info.totalSets} sets logged.`;
  }

  function renderSuggestion(recovery) {
    if (latestCheckin?.status === "Experiencing discomfort") {
      suggestion.textContent = "You reported discomfort. Do not push through pain or choose a movement that makes it worse. Rest or seek qualified professional guidance if needed.";
      return;
    }
    if (latestCheckin?.status === "Very fatigued" || latestCheckin?.soreness === "High") {
      suggestion.textContent = "Your latest check-in reports substantial fatigue. Consider rest; do not feel pressured to train. Recovery estimates are only guidance.";
      return;
    }
    const recovering = recovery.filter(item => item.status === "recovering" || item.status === "fatigued");
    if (recovering.length) {
      suggestion.textContent = `Recent training or check-in data indicates ${recovering.map(item => item.muscle).join(", ")} may need more recovery. If you feel well, a session focused on other available muscle groups is an option.`;
    } else {
      suggestion.textContent = "No current fatigue flag is recorded. Choose a session that fits how you feel and your saved plan.";
    }
  }

  document.querySelector("#checkin-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    data.muscles = new FormData(form).getAll("muscles");
    formError.textContent = "";
    try {
      await FitTrackAPI.request("/recovery/check-in", { method: "POST", body: JSON.stringify(data) });
      form.reset();
      await load();
    } catch (error) {
      formError.textContent = error.message;
    }
  });

  load();
})();
