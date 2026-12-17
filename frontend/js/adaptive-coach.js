(() => {
  const suggestionHost = document.querySelector("#adaptive-suggestion");
  const activityHost = document.querySelector("#adaptive-activity");
  const errorHost = document.querySelector("#adaptive-error");
  let recommendation;

  async function load() {
    errorHost.textContent = "";
    suggestionHost.textContent = "Analyzing your saved training activity…";
    try {
      const result = await FitTrackAPI.request("/plans/adaptive");
      recommendation = result.recommendation;
      render(result);
    } catch (error) {
      suggestionHost.textContent = "";
      errorHost.textContent = error.message;
    }
  }

  function render(result) {
    suggestionHost.replaceChildren();
    const heading = document.createElement("h2");
    const explanation = document.createElement("p");
    explanation.className = "muted";
    explanation.textContent = result.message;
    suggestionHost.append(heading, explanation);
    const actions = document.createElement("div");
    actions.className = "form-actions";

    if (recommendation) {
      heading.textContent = recommendation.title;
      const proposed = document.createElement("p");
      proposed.textContent = recommendation.type === "adjust-frequency"
        ? `Proposed weekly target: ${recommendation.proposedDaysPerWeek} training days.`
        : "This suggestion does not force a workout or diagnose a health condition.";
      suggestionHost.append(proposed);
      const accept = document.createElement("button");
      accept.type = "button";
      accept.className = "button primary";
      accept.textContent = "Accept suggestion";
      accept.addEventListener("click", () => decide("accepted"));
      const reject = document.createElement("button");
      reject.type = "button";
      reject.className = "button secondary";
      reject.textContent = "Decline";
      reject.addEventListener("click", () => decide("rejected"));
      actions.append(accept, reject);
      suggestionHost.append(actions);
    } else {
      heading.textContent = result.decision ? "Suggestion already reviewed" : "No new adjustment suggested";
    }

    const metrics = [
      ["Workouts in last 28 days", result.activity.workoutsLast28Days],
      ["Average sessions per week", result.activity.averagePerWeek],
      ["Current weekly target", result.activity.targetDaysPerWeek]
    ];
    activityHost.replaceChildren(...metrics.map(([label, value]) => {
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

  async function decide(action) {
    if (!recommendation) return;
    errorHost.textContent = "";
    const buttons = suggestionHost.querySelectorAll("button");
    buttons.forEach(button => { button.disabled = true; });
    try {
      const result = await FitTrackAPI.request("/plans/adaptive/decision", {
        method: "POST",
        body: JSON.stringify({ recommendationId: recommendation.id, action })
      });
      errorHost.textContent = result.message;
      await load();
    } catch (error) {
      errorHost.textContent = error.message;
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  load();
})();
