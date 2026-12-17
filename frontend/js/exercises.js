(() => {
  const grid = document.querySelector("#exercise-grid");
  const error = document.querySelector("#exercise-error");
  let exercises = [];

  async function load() {
    error.textContent = "";
    try {
      const [library, customExercises] = await Promise.all([
        FitTrackAPI.request("/exercises/library"),
        FitTrackAPI.exercises()
      ]);
      exercises = [
        ...library,
        ...customExercises.map(exercise => ({
          ...exercise,
          description: exercise.description || "A custom exercise in your personal library.",
          instructions: exercise.description || "Use a controlled, comfortable range of motion.",
          steps: [exercise.description || "Use a controlled, comfortable range of motion."],
          commonMistakes: ["Using momentum instead of controlled movement.", "Continuing when form cannot be maintained."],
          muscles: Array.isArray(exercise.muscles) ? exercise.muscles : [],
          primaryMuscle: (exercise.muscles || [])[0] || "Full body",
          secondaryMuscles: (exercise.muscles || []).slice(1),
          categories: [exercise.category || "Custom"],
          equipment: exercise.equipment || [],
          difficulty: exercise.difficulty || "Custom"
        }))
      ];
      render();
    } catch (requestError) {
      grid.replaceChildren();
      error.textContent = requestError.message;
    }
  }

  function render() {
    const search = document.querySelector("#exercise-search").value.trim().toLowerCase();
    const category = document.querySelector("#exercise-filter").value;
    const muscle = document.querySelector("#muscle-filter").value;
    const equipment = document.querySelector("#equipment-filter").value;
    const difficulty = document.querySelector("#difficulty-filter").value;
    const filtered = exercises.filter(exercise =>
      (!category || exercise.category === category || (exercise.categories || []).includes(category)) &&
      (!muscle || exercise.muscles.includes(muscle)) &&
      (!equipment || exercise.equipment.includes(equipment)) &&
      (!difficulty || exercise.difficulty === difficulty) &&
      (!search || `${exercise.name} ${exercise.description} ${exercise.muscles.join(" ")}`.toLowerCase().includes(search))
    );
    grid.replaceChildren(...filtered.map(createCard));
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No exercises match these filters.";
      grid.append(empty);
    }
    FitTrackDemos.setup(grid);
  }

  function createCard(exercise) {
    const card = document.createElement("article");
    card.className = "card exercise-card";
    const category = document.createElement("small");
    category.textContent = exercise.category || "Custom";
    const title = document.createElement("h3");
    title.textContent = exercise.name;
    const description = document.createElement("p");
    description.textContent = exercise.description;
    const meta = document.createElement("div");
    meta.className = "exercise-meta";
    meta.textContent = `${exercise.primaryMuscle || exercise.muscles[0] || "Full body"} · ${exercise.difficulty}`;
    const demo = document.createElement("div");
    demo.innerHTML = FitTrackDemos.render(exercise, window.FitTrackI18n ? FitTrackI18n.getLanguage() : "it");
    const details = document.createElement("button");
    details.type = "button";
    details.className = "text-button";
    details.textContent = "View details";
    details.addEventListener("click", () => showDetails(exercise));
    card.append(category, title, description, meta, demo.firstElementChild, details);
    return card;
  }

  function showDetails(exercise) {
    const section = document.querySelector("#exercise-detail");
    document.querySelector("#detail-name").textContent = exercise.name;
    document.querySelector("#detail-description").textContent = exercise.instructions || exercise.description;
    document.querySelector("#detail-muscles").textContent = exercise.muscles.join(", ") || "Not specified";
    document.querySelector("#detail-equipment").textContent = exercise.equipment.join(", ") || "Not specified";
    document.querySelector("#detail-difficulty").textContent = exercise.difficulty || "Custom";
    document.querySelector("#detail-prescription").textContent = exercise.sets
      ? `${exercise.sets} sets · ${exercise.reps || exercise.measurement || "as comfortable"} · ${exercise.restSeconds || 60}s rest`
      : exercise.measurement || "As appropriate";
    document.querySelector("#detail-steps").replaceChildren(...(exercise.steps || []).map(textItem));
    document.querySelector("#detail-mistakes").replaceChildren(...(exercise.commonMistakes || []).map(textItem));
    const demoHost = document.querySelector("#detail-demo");
    demoHost.innerHTML = FitTrackDemos.render(exercise, window.FitTrackI18n ? FitTrackI18n.getLanguage() : "it");
    FitTrackDemos.setup(demoHost);
    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function textItem(value) {
    const item = document.createElement("li");
    item.textContent = value;
    return item;
  }

  async function addCustomExercise() {
    const name = prompt("Exercise name");
    if (!name || !name.trim()) return;
    const category = prompt("Category", "Gym") || "Gym";
    const measurement = prompt("Measurement (repetitions, duration, or weight)", "repetitions") || "repetitions";
    error.textContent = "";
    try {
      await FitTrackAPI.request("/exercises", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), category, measurement, muscles: ["Core"] })
      });
      await load();
    } catch (requestError) {
      error.textContent = requestError.message;
    }
  }

  ["#exercise-search", "#exercise-filter", "#muscle-filter", "#equipment-filter", "#difficulty-filter"].forEach(selector => {
    const control = document.querySelector(selector);
    control.addEventListener(selector === "#exercise-search" ? "input" : "change", render);
  });
  document.querySelector("#custom-exercise").addEventListener("click", addCustomExercise);
  document.querySelector("#close-exercise-detail").addEventListener("click", () => { document.querySelector("#exercise-detail").hidden = true; });
  load();
})();
