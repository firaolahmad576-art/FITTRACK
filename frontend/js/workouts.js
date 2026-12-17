(() => {
  const form = document.querySelector("#workout-form");
  const rows = document.querySelector("#exercise-rows");
  const formError = document.querySelector("#form-error");
  const plannedDate = new URLSearchParams(location.search).get("planDate");
  let user;
  let preferences = {};
  let planDay;
  let session;
  let sessionTimer;
  let restTimer;
  let recoveryChoices = [];
  let sessionStorageKey;

  function rowTemplate() {
    const row = document.createElement("div");
    row.className = "exercise-row";
    row.innerHTML = `<input name="exerciseName" placeholder="Exercise name" required><input name="sets" type="number" min="0" placeholder="Sets"><input name="reps" type="number" min="0" placeholder="Reps"><input name="weight" type="number" min="0" step="0.5" placeholder="Weight"><input name="duration" type="number" min="0" placeholder="Seconds"><button type="button" class="remove-exercise">Remove</button>`;
    row.querySelector(".remove-exercise").addEventListener("click", () => row.remove());
    return row;
  }

  rows.append(rowTemplate());
  document.querySelector("#add-exercise").addEventListener("click", () => rows.append(rowTemplate()));
  const currentDate = new Date();
  form.elements.date.value = localDateString(currentDate);
  document.querySelector("#manual-entry").addEventListener("click", () => {
    document.querySelector("#guided-overview").hidden = true;
    form.hidden = false;
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const exercises = [...document.querySelectorAll(".exercise-row")].map(row =>
      Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.name, input.value]))
    );
    formError.textContent = "";
    try {
      await FitTrackAPI.request("/workouts", {
        method: "POST",
        body: JSON.stringify({ ...data, duration: Number(data.duration) * 60, exercises })
      });
      location.href = "/pages/history.html";
    } catch (requestError) {
      formError.textContent = requestError.message;
    }
  });

  async function loadPlannedWorkout() {
    const { user: currentUser } = await FitTrackAPI.get();
    user = currentUser;
    preferences = currentUser.preferences || {};
    sessionStorageKey = `fittrack_active_session_${user.id}`;
    if (!plannedDate) return;

    const { plan } = await FitTrackAPI.plan();
    planDay = plan?.schedule.find(day => day.date === plannedDate);
    if (!planDay || planDay.restDay || !planDay.workout) throw new Error("No planned workout was found for this date.");
    form.elements.date.value = planDay.date;
    form.elements.name.value = planDay.workout.name;
    form.elements.category.value = planDay.workout.category;
    form.elements.duration.value = planDay.workout.estimatedMinutes;
    rows.replaceChildren();
    for (const exercise of planDay.workout.exercises) {
      const row = rowTemplate();
      row.querySelector('[name="exerciseName"]').value = exercise.exerciseName;
      row.querySelector('[name="sets"]').value = exercise.sets;
      row.querySelector('[name="reps"]').value = Number(String(exercise.reps).split("-")[0]) || 0;
      row.querySelector('[name="duration"]').value = exercise.duration || "";
      rows.append(row);
    }

    document.querySelector("#guided-overview").hidden = false;
    document.querySelector("#guided-title").textContent = planDay.workout.name;
    document.querySelector("#guided-summary-meta").textContent =
      `${planDay.workout.estimatedMinutes} min · ${planDay.workout.exercises.length} exercises`;
    document.querySelector("#guided-muscles").textContent = planDay.workout.targetMuscles.join(" · ");
    form.hidden = true;
    const saved = readSavedSession();
    if (saved && saved.date === planDay.date) {
      session = saved;
      document.querySelector("#guided-start").hidden = true;
      document.querySelector("#guided-resume").hidden = false;
    }
  }

  function newSession() {
    const exercises = planDay.workout.exercises.map(exercise => {
      const setCount = Math.max(1, Math.min(12, Number(exercise.sets) || 1));
      const duration = Number(exercise.duration) || 0;
      const reps = duration ? 0 : Number(String(exercise.reps || "8").split("-")[0]) || 8;
      return {
        exerciseName: exercise.exerciseName,
        movement: exercise.movement,
        muscles: exercise.muscles || [],
        equipment: exercise.equipment || [],
        instructions: exercise.instructions || "",
        steps: exercise.steps || [],
        demoId: exercise.demoId,
        difficulty: exercise.difficulty,
        restSeconds: Number(exercise.restSeconds) || 60,
        plannedSets: setCount,
        duration,
        skipped: false,
        setLogs: Array.from({ length: setCount }, (_, index) => ({
          set: index + 1,
          reps,
          weight: 0,
          duration,
          completed: false
        }))
      };
    });
    session = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: planDay.date,
      name: planDay.workout.name,
      category: planDay.workout.category,
      targetMinutes: planDay.workout.estimatedMinutes,
      exercises,
      currentExerciseIndex: 0,
      currentSetIndex: 0,
      startedAt: Date.now(),
      pausedAt: null,
      pausedMilliseconds: 0,
      restEndsAt: null
    };
    persistSession();
    showSession();
  }

  function readSavedSession() {
    try {
      const saved = JSON.parse(localStorage.getItem(sessionStorageKey) || "null");
      if (!saved || !Array.isArray(saved.exercises) || saved.date !== plannedDate) return null;
      return saved;
    } catch (error) {
      console.error("Could not read the saved guided workout session.", error);
      return null;
    }
  }

  function persistSession() {
    if (session && sessionStorageKey) localStorage.setItem(sessionStorageKey, JSON.stringify(session));
  }

  function showSession() {
    document.querySelector("#guided-overview").hidden = true;
    document.querySelector("#guided-summary").hidden = true;
    document.querySelector("#guided-session").hidden = false;
    form.hidden = true;
    document.querySelector("#guided-pause").textContent = session.pausedAt ? "Resume" : "Pause";
    renderSession();
    clearInterval(sessionTimer);
    if (!session.pausedAt) sessionTimer = setInterval(updateProgress, 1000);
    if (session.restEndsAt && !session.pausedAt) startRestTimer();
  }

  function renderSession() {
    const index = session.currentExerciseIndex;
    const exercise = session.exercises[index];
    if (!exercise) {
      document.querySelector("#guided-exercise-name").textContent = "All planned exercises are complete";
      document.querySelector("#guided-demo").replaceChildren();
      document.querySelector("#guided-instructions").textContent = "Review your work, then complete the workout to save it to your history.";
      document.querySelector("#guided-set-fields").replaceChildren();
      document.querySelector("#guided-complete-set").hidden = true;
    } else {
      document.querySelector("#guided-complete-set").hidden = false;
      document.querySelector("#guided-exercise-name").textContent = exercise.exerciseName;
      document.querySelector("#guided-instructions").textContent = exercise.instructions;
      const demoHost = document.querySelector("#guided-demo");
      const catalog = recoveryChoices.find(item => item.name === exercise.exerciseName) || exercise;
      demoHost.innerHTML = FitTrackDemos.render({ ...catalog, ...exercise }, window.FitTrackI18n ? FitTrackI18n.getLanguage() : "it");
      FitTrackDemos.setup(demoHost);
      const steps = exercise.steps?.length ? exercise.steps : [exercise.instructions];
      document.querySelector("#guided-steps").replaceChildren(...steps.map(value => {
        const item = document.createElement("li");
        item.textContent = value;
        return item;
      }));
      renderSetFields(exercise);
      renderSubstitutions(exercise);
    }
    const completed = session.exercises.reduce((total, item) => total + item.setLogs.filter(set => set.completed).length, 0);
    const total = session.exercises.reduce((sum, item) => sum + item.plannedSets, 0);
    const progress = total ? Math.round(completed / total * 100) : 0;
    document.querySelector("#guided-progress").value = progress;
    document.querySelector("#guided-progress-label").textContent =
      `Exercise ${Math.min(index + 1, session.exercises.length)} of ${session.exercises.length} · ${completed}/${total} sets complete`;
    renderExerciseList();
    updateProgress();
    if (session.restEndsAt) startRestTimer();
    else document.querySelector("#guided-rest").hidden = true;
    document.querySelector("#guided-complete-set").disabled =
      Boolean(session.pausedAt) || !exercise || !exercise.setLogs[session.currentSetIndex] || Boolean(session.restEndsAt);
    document.querySelector("#guided-previous").disabled = Boolean(session.pausedAt) || session.currentExerciseIndex <= 0;
    document.querySelector("#guided-skip").disabled = Boolean(session.pausedAt) || !exercise;
    document.querySelector("#guided-finish").disabled = Boolean(session.pausedAt);
    persistSession();
  }

  function renderSetFields(exercise) {
    const host = document.querySelector("#guided-set-fields");
    const activeSet = exercise.setLogs[session.currentSetIndex];
    if (!activeSet) {
      host.innerHTML = `<p class="muted">All ${exercise.plannedSets} sets for this exercise are logged.</p>`;
      document.querySelector("#guided-complete-set").disabled = true;
      return;
    }
    document.querySelector("#guided-complete-set").disabled = Boolean(session.pausedAt);
    const field = (labelText, name, value, step = "1") => {
      const label = document.createElement("label");
      label.className = "field";
      label.textContent = labelText;
      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.step = step;
      input.value = value;
      input.dataset.sessionField = name;
      label.append(input);
      return label;
    };
    const setHeading = document.createElement("h3");
    setHeading.textContent = `Set ${activeSet.set} of ${exercise.plannedSets}`;
    host.replaceChildren(setHeading);
    if (exercise.duration > 0) {
      host.append(field("Duration (seconds)", "duration", activeSet.duration || exercise.duration));
      host.append(field("Rest after set (seconds)", "rest", exercise.restSeconds));
    } else {
      host.append(field("Repetitions", "reps", activeSet.reps || 0));
      host.append(field("Load", "weight", activeSet.weight || 0, "0.5"));
      host.append(field("Rest after set (seconds)", "rest", exercise.restSeconds));
    }
    host.querySelectorAll("[data-session-field]").forEach(input => input.addEventListener("change", () => {
      const key = input.dataset.sessionField;
      const value = Number(input.value);
      if (key === "rest") exercise.restSeconds = Math.max(0, Math.min(600, value));
      else activeSet[key] = Math.max(0, value);
      persistSession();
    }));
  }

  function renderExerciseList() {
    const host = document.querySelector("#guided-exercise-list");
    host.replaceChildren(...session.exercises.map((exercise, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "guided-list-item";
      const done = exercise.setLogs.filter(set => set.completed).length;
      button.textContent = `${exercise.exerciseName} · ${done}/${exercise.plannedSets}${exercise.skipped ? " · skipped" : ""}`;
      button.disabled = Boolean(session.pausedAt);
      button.addEventListener("click", () => {
        session.currentExerciseIndex = index;
        const nextSet = exercise.setLogs.findIndex(set => !set.completed);
        session.currentSetIndex = nextSet < 0 ? exercise.setLogs.length : nextSet;
        session.restEndsAt = null;
        persistSession();
        renderSession();
      });
      item.append(button);
      return item;
    }));
  }

  function renderSubstitutions(exercise) {
    const select = document.querySelector("#guided-replacement");
    const matches = recoveryChoices.filter(candidate =>
      candidate.name !== exercise.exerciseName &&
      (!exercise.movement || candidate.movement === exercise.movement) &&
      candidate.muscles.some(muscle => exercise.muscles.includes(muscle)) &&
      hasEquipment(candidate.equipment) &&
      difficultyAllowed(candidate.difficulty)
    );
    select.replaceChildren(new Option("Choose an equivalent exercise", ""));
    matches.forEach(candidate => select.add(new Option(`${candidate.name} · ${candidate.primaryMuscle}`, candidate.name)));
    document.querySelector("#guided-replace").disabled = matches.length === 0;
  }

  function hasEquipment(required = []) {
    if (!required.length || required.includes("None")) return true;
    const available = preferences.equipment || ["No equipment"];
    return available.includes("Gym equipment") || required.every(item => available.includes(item));
  }

  function difficultyAllowed(difficulty) {
    if (preferences.fitnessLevel === "Advanced") return true;
    if (preferences.fitnessLevel === "Intermediate") return difficulty !== "Advanced";
    return difficulty === "Beginner";
  }

  document.querySelector("#guided-replace").addEventListener("click", () => {
    const nextName = document.querySelector("#guided-replacement").value;
    if (!nextName) return;
    const replacement = recoveryChoices.find(item => item.name === nextName);
    const exercise = session.exercises[session.currentExerciseIndex];
    if (!replacement || !exercise) return;
    exercise.exerciseName = replacement.name;
    exercise.movement = replacement.movement;
    exercise.muscles = replacement.muscles;
    exercise.equipment = replacement.equipment;
    exercise.instructions = replacement.instructions;
    exercise.steps = replacement.steps;
    exercise.demoId = replacement.demoId;
    exercise.restSeconds = replacement.restSeconds || exercise.restSeconds;
    document.querySelector("#guided-feedback").textContent = `Replaced with ${replacement.name}.`;
    persistSession();
    renderSession();
  });

  document.querySelector("#guided-complete-set").addEventListener("click", () => {
    const exercise = session.exercises[session.currentExerciseIndex];
    if (!exercise || session.restEndsAt) return;
    const activeSet = exercise.setLogs[session.currentSetIndex];
    if (!activeSet) return;
    document.querySelector("#guided-set-fields").querySelectorAll("[data-session-field]").forEach(input => {
      const key = input.dataset.sessionField;
      if (key !== "rest") activeSet[key] = Number(input.value) || 0;
      else exercise.restSeconds = Number(input.value) || 0;
    });
    activeSet.completed = true;
    document.querySelector("#guided-feedback").textContent = `Set ${activeSet.set} completed.`;
    const nextSet = exercise.setLogs.findIndex(set => !set.completed);
    if (nextSet >= 0) {
      if (exercise.restSeconds > 0) {
        session.currentSetIndex = nextSet;
        session.restEndsAt = Date.now() + exercise.restSeconds * 1000;
      } else {
        session.currentSetIndex = nextSet;
      }
    } else {
      session.currentExerciseIndex += 1;
      while (session.currentExerciseIndex < session.exercises.length &&
          (session.exercises[session.currentExerciseIndex].skipped ||
           session.exercises[session.currentExerciseIndex].setLogs.every(set => set.completed))) {
        session.currentExerciseIndex += 1;
      }
      session.currentSetIndex = 0;
      session.restEndsAt = null;
    }
    persistSession();
    renderSession();
  });

  function startRestTimer() {
    clearInterval(restTimer);
    if (!session?.restEndsAt || session.pausedAt) return;
    const rest = document.querySelector("#guided-rest");
    rest.hidden = false;
    document.querySelector("#guided-complete-set").disabled = true;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((session.restEndsAt - Date.now()) / 1000));
      document.querySelector("#guided-rest-time").textContent = formatClock(remaining);
      if (remaining === 0) {
        clearInterval(restTimer);
        session.restEndsAt = null;
        document.querySelector("#guided-feedback").textContent = "Rest complete. Continue when you are ready.";
        persistSession();
        renderSession();
      }
    };
    tick();
    restTimer = setInterval(tick, 500);
  }

  document.querySelector("#guided-pause").addEventListener("click", () => {
    if (session.pausedAt) {
      const pausedFor = Date.now() - session.pausedAt;
      session.pausedMilliseconds += pausedFor;
      if (session.restEndsAt) session.restEndsAt += pausedFor;
      session.pausedAt = null;
      document.querySelector("#guided-feedback").textContent = "Workout resumed.";
    } else {
      session.pausedAt = Date.now();
      document.querySelector("#guided-feedback").textContent = "Workout paused.";
      clearInterval(restTimer);
    }
    persistSession();
    showSession();
  });

  document.querySelector("#guided-previous").addEventListener("click", () => {
    if (session.pausedAt || session.currentExerciseIndex <= 0) return;
    session.currentExerciseIndex -= 1;
    session.currentSetIndex = Math.max(0, session.exercises[session.currentExerciseIndex].setLogs.findIndex(set => !set.completed));
    session.restEndsAt = null;
    persistSession();
    renderSession();
  });

  document.querySelector("#guided-skip").addEventListener("click", () => {
    if (session.pausedAt) return;
    const exercise = session.exercises[session.currentExerciseIndex];
    if (!exercise) return;
    exercise.skipped = true;
    session.currentExerciseIndex += 1;
    session.currentSetIndex = 0;
    session.restEndsAt = null;
    document.querySelector("#guided-feedback").textContent = "Exercise skipped. Completed sets will still be saved.";
    persistSession();
    renderSession();
  });

  document.querySelector("#guided-finish").addEventListener("click", saveGuidedWorkout);
  async function saveGuidedWorkout() {
    const completedSets = session.exercises.reduce((total, exercise) =>
      total + exercise.setLogs.filter(set => set.completed).length, 0);
    if (!completedSets && !confirm("No sets are marked complete. Save this as a session with no completed sets?")) return;
    const elapsed = elapsedSeconds();
    const exercises = session.exercises.map(exercise => {
      const completed = exercise.setLogs.filter(set => set.completed);
      return {
        exerciseName: exercise.exerciseName,
        muscles: exercise.muscles,
        equipment: exercise.equipment,
        sets: exercise.plannedSets,
        completedSets: completed.length,
        reps: completed.reduce((sum, set) => sum + (Number(set.reps) || 0), 0),
        weight: completed.length ? Math.max(...completed.map(set => Number(set.weight) || 0)) : 0,
        duration: completed.reduce((sum, set) => sum + (Number(set.duration) || 0), 0),
        setLogs: exercise.setLogs,
        skipped: exercise.skipped
      };
    });
    const button = document.querySelector("#guided-finish");
    button.disabled = true;
    try {
      await FitTrackAPI.request("/workouts", {
        method: "POST",
        body: JSON.stringify({
          date: session.date,
          name: session.name,
          category: session.category,
          duration: elapsed,
          exercises,
          notes: "Guided workout session"
        })
      });
      clearInterval(sessionTimer);
      clearInterval(restTimer);
      localStorage.removeItem(sessionStorageKey);
      document.querySelector("#guided-session").hidden = true;
      document.querySelector("#guided-summary").hidden = false;
      document.querySelector("#guided-summary-text").textContent =
        `${formatClock(elapsed)} · ${completedSets} sets completed · ${session.exercises.length} exercises planned.`;
    } catch (error) {
      document.querySelector("#guided-feedback").textContent = `Couldn't save this workout: ${error.message}`;
      button.disabled = false;
    }
  }

  function elapsedSeconds() {
    const pausedNow = session.pausedAt ? Date.now() - session.pausedAt : 0;
    return Math.max(0, Math.floor((Date.now() - session.startedAt - session.pausedMilliseconds - pausedNow) / 1000));
  }

  function updateProgress() {
    const elapsed = elapsedSeconds();
    document.querySelector("#guided-elapsed").textContent = `${formatClock(elapsed)} elapsed`;
  }

  function formatClock(seconds) {
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function localDateString(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  document.querySelector("#guided-start").addEventListener("click", newSession);
  document.querySelector("#guided-resume").addEventListener("click", showSession);

  async function loadExerciseChoices() {
    try {
      recoveryChoices = await FitTrackAPI.request("/exercises/library");
    } catch (error) {
      document.querySelector("#guided-feedback").textContent = `Exercise alternatives could not be loaded: ${error.message}`;
    }
  }

  const stopwatch = FitTrackTimers.stopWatch();
  const stopwatchLabel = document.querySelector("#stopwatch");
  stopwatch.onTick = seconds => { stopwatchLabel.textContent = formatClock(Math.floor(seconds)); };
  document.querySelector("#timer-start").addEventListener("click", () => stopwatch.start());
  document.querySelector("#timer-pause").addEventListener("click", () => stopwatch.pause());
  document.querySelector("#timer-reset").addEventListener("click", () => stopwatch.reset());

  let countdown = FitTrackTimers.countdown(Number(document.querySelector("#countdown-seconds").value));
  const countdownLabel = document.querySelector("#countdown");
  countdown.onTick = seconds => { countdownLabel.textContent = formatClock(seconds); };
  countdown.onDone = () => {
    countdownLabel.textContent = "Complete";
    if (localStorage.getItem("fittrack_sound") === "on" && "AudioContext" in window) {
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      oscillator.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.18);
      oscillator.onended = () => audio.close();
    }
  };
  document.querySelector("#countdown-start").addEventListener("click", () => {
    if (!countdown.remaining) {
      countdown = FitTrackTimers.countdown(Number(document.querySelector("#countdown-seconds").value));
      countdown.onTick = seconds => { countdownLabel.textContent = formatClock(seconds); };
      countdown.onDone = () => { countdownLabel.textContent = "Complete"; };
    }
    countdown.start();
  });
  document.querySelector("#countdown-pause").addEventListener("click", () => countdown.pause());
  document.querySelector("#countdown-reset").addEventListener("click", () => {
    const seconds = Number(document.querySelector("#countdown-seconds").value) || 60;
    countdown = FitTrackTimers.countdown(seconds);
    countdown.reset(seconds);
    countdownLabel.textContent = formatClock(seconds);
  });

  loadExerciseChoices();
  loadPlannedWorkout().catch(error => {
    formError.textContent = error.message;
    document.querySelector("#guided-overview").hidden = true;
  });
})();
