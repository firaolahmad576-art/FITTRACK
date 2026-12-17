(() => {
  const form = document.querySelector("#onboarding-form");
  const steps = [...form.querySelectorAll(".onboarding-step")];
  const next = document.querySelector("#onboarding-next");
  const back = document.querySelector("#onboarding-back");
  const skip = document.querySelector("#skip-onboarding");
  const error = document.querySelector("#onboarding-error");
  const progress = document.querySelector("#onboarding-progress-bar");
  const stepLabel = document.querySelector("#onboarding-step-label");
  let currentStep = 0;

  function preferences() {
    return {
      fitnessLevel: form.elements.fitnessLevel.value,
      training: [...form.querySelectorAll('[name="training"]:checked')].map(input => input.value),
      goals: [...form.querySelectorAll('[name="goals"]:checked')].map(input => input.value),
      daysPerWeek: Number(form.elements.daysPerWeek.value),
      sessionMinutes: Number(form.elements.sessionMinutes.value),
      preferredDays: [...form.querySelectorAll('[name="preferredDays"]:checked')].map(input => Number(input.value)),
      equipment: [...form.querySelectorAll('[name="equipment"]:checked')].map(input => input.value),
      otherEquipment: form.elements.otherEquipment.value.trim(),
      movementLimitations: form.elements.movementLimitations.value.split(/[,\n]/).map(value => value.trim()).filter(Boolean)
    };
  }

  function showStep(index) {
    currentStep = index;
    steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
    progress.style.width = `${((index + 1) / steps.length) * 100}%`;
    stepLabel.textContent = `Step ${index + 1} of ${steps.length} · ${steps[index].dataset.title}`;
    back.hidden = index === 0;
    skip.hidden = false;
    next.textContent = index === steps.length - 1 ? "Generate my plan" : "Continue";
    if (index === steps.length - 1) renderReview();
  }

  function renderReview() {
    const data = preferences();
    const rows = [
      ["Fitness level", data.fitnessLevel],
      ["Training", data.training.join(", ") || "General fitness"],
      ["Goals", data.goals.join(", ") || "General fitness"],
      ["Availability", `${data.daysPerWeek} days · ${data.sessionMinutes} minutes`],
      ["Equipment", data.equipment.join(", ") || "No equipment"],
      ["Preferred days", data.preferredDays.length ? data.preferredDays.map(day => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day]).join(", ") : "Flexible"],
      ["Movements to avoid", data.movementLimitations.join(", ") || "None specified"]
    ];
    const review = document.querySelector("#onboarding-review");
    review.replaceChildren(...rows.flatMap(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      return [term, description];
    }));
  }

  async function generatePlan(data) {
    error.textContent = "";
    form.hidden = true;
    document.querySelector(".onboarding-heading").hidden = true;
    document.querySelector("#plan-generation").hidden = false;
    const content = document.querySelector("#plan-generation-content");
    content.innerHTML = '<div class="plan-loader" aria-hidden="true"></div><h2>Saving your training preferences…</h2><p class="muted">Your selected schedule, equipment, and exercise limits are being saved.</p>';
    try {
      await FitTrackAPI.request("/user/onboarding", { method: "PUT", body: JSON.stringify({ preferences: data }) });
      content.innerHTML = '<div class="plan-loader" aria-hidden="true"></div><h2>Building your weekly training plan…</h2><p class="muted">Matching exercises to your equipment and distributing sessions around your preferred days.</p>';
      await FitTrackAPI.generatePlan();
      content.innerHTML = '<p class="eyebrow">READY WHEN YOU ARE</p><h2>Your FITTRACK training plan is ready!</h2><p class="muted">Your first week has been saved with sessions, exercises, sets, reps or timed work, and recovery days.</p><a class="button primary" href="/pages/training-plan.html">View my training plan</a>';
    } catch (requestError) {
      content.innerHTML = `<h2>We couldn't create your plan yet.</h2><p class="form-error" role="alert">${escapeHTML(requestError.message)}</p><button id="retry-plan" class="button primary" type="button">Try again</button>`;
      document.querySelector("#retry-plan").addEventListener("click", () => generatePlan(data));
    }
  }

  function escapeHTML(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  async function loadSavedPreferences() {
    if (!new URLSearchParams(location.search).has("edit")) return;
    next.disabled = back.disabled = skip.disabled = true;
    try {
      const { user } = await FitTrackAPI.get();
      const saved = user.preferences || {};
      form.querySelectorAll('[name="fitnessLevel"]').forEach(input => { input.checked = input.value === saved.fitnessLevel; });
      form.querySelectorAll('[name="training"],[name="goals"],[name="equipment"]').forEach(input => {
        input.checked = (saved[input.name] || []).includes(input.value);
      });
      form.elements.daysPerWeek.value = saved.daysPerWeek || 3;
      form.elements.sessionMinutes.value = saved.sessionMinutes || 45;
      form.querySelectorAll('[name="preferredDays"]').forEach(input => {
        input.checked = (saved.preferredDays || []).includes(Number(input.value));
      });
      form.elements.otherEquipment.value = saved.otherEquipment || "";
      form.elements.movementLimitations.value = (saved.movementLimitations || []).join(", ");
      if (!form.querySelector('[name="training"]:checked')) form.querySelector('[name="training"][value="General fitness"]').checked = true;
      if (!form.querySelector('[name="goals"]:checked')) form.querySelector('[name="goals"][value="General fitness"]').checked = true;
      if (!form.querySelector('[name="equipment"]:checked')) form.querySelector('[name="equipment"][value="No equipment"]').checked = true;
    } catch (requestError) {
      error.textContent = requestError.message;
    } finally {
      next.disabled = back.disabled = skip.disabled = false;
    }
  }

  next.addEventListener("click", () => {
    if (currentStep === 1 && !form.querySelector('[name="training"]:checked')) {
      error.textContent = "Choose at least one training style.";
      return;
    }
    if (currentStep === 2 && !form.querySelector('[name="goals"]:checked')) {
      error.textContent = "Choose at least one goal.";
      return;
    }
    if (currentStep === steps.length - 1) {
      generatePlan(preferences());
      return;
    }
    error.textContent = "";
    showStep(currentStep + 1);
  });

  back.addEventListener("click", () => showStep(Math.max(0, currentStep - 1)));
  form.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => showStep(Number(button.dataset.edit))));
  skip.addEventListener("click", () => generatePlan({}));

  const noEquipment = form.querySelector('[name="equipment"][value="No equipment"]');
  noEquipment.addEventListener("change", () => {
    if (noEquipment.checked) form.querySelectorAll('[name="equipment"]:not([value="No equipment"])').forEach(input => { input.checked = false; });
  });
  form.querySelectorAll('[name="equipment"]:not([value="No equipment"])').forEach(input => input.addEventListener("change", () => {
    if (input.checked) noEquipment.checked = false;
    if (![...form.querySelectorAll('[name="equipment"]:not([value="No equipment"])')].some(item => item.checked)) noEquipment.checked = true;
  }));
  showStep(0);
  loadSavedPreferences();
})();
