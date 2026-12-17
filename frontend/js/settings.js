(() => {
  const form = document.querySelector("#settings-form");
  const message = document.querySelector("#settings-message");
  const theme = document.querySelector("#theme");
  const units = document.querySelector("#units");
  const language = document.querySelector("#settings-language");

  async function load() {
    try {
      const { user } = await FitTrackAPI.get();
      form.elements.name.value = user.name || "";
      theme.value = user.settings?.theme || localStorage.getItem("fittrack_theme") || "dark";
      units.value = user.settings?.units || localStorage.getItem("fittrack_units") || "Metric";
      language.value = user.preferences?.language || FitTrackI18n.getLanguage();
      if (user.preferences?.language) FitTrackI18n.setLanguage(user.preferences.language);
      const selectedEquipment = user.preferences?.equipment || ["No equipment"];
      form.querySelectorAll('[name="equipment"]').forEach(input => {
        input.checked = selectedEquipment.includes(input.value);
      });
      document.querySelector("#sound-toggle").checked = localStorage.getItem("fittrack_sound") === "on";
      applyTheme(theme.value);
    } catch (error) {
      message.textContent = error.message;
    }
  }

  function applyTheme(value) {
    document.documentElement.classList.toggle("light-mode", value === "light");
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "";
    const equipment = [...form.querySelectorAll('[name="equipment"]:checked')].map(input => input.value);
    if (!equipment.length) {
      message.textContent = "Choose at least one equipment option.";
      return;
    }
    const saveButton = form.querySelector('button[type="submit"]');
    saveButton.disabled = true;
    try {
      const result = await FitTrackAPI.request("/user/settings", {
        method: "PUT",
        body: JSON.stringify({
          name: form.elements.name.value,
          language: language.value,
          theme: theme.value,
          units: units.value,
          equipment
        })
      });
      localStorage.setItem("fittrack_theme", theme.value);
      localStorage.setItem("fittrack_units", units.value);
      localStorage.setItem("fittrack_sound", document.querySelector("#sound-toggle").checked ? "on" : "off");
      FitTrackI18n.setLanguage(result.preferences.language);
      applyTheme(theme.value);
      message.textContent = "Preferences saved.";
    } catch (error) {
      message.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  theme.addEventListener("change", () => applyTheme(theme.value));
  document.querySelector("#export-json").addEventListener("click", async () => {
    message.textContent = "";
    try {
      const backup = await FitTrackAPI.request("/user/export");
      download("fittrack-backup.json", JSON.stringify(backup, null, 2), "application/json");
    } catch (error) {
      message.textContent = error.message;
    }
  });

  document.querySelector("#export-csv").addEventListener("click", async () => {
    message.textContent = "";
    try {
      const { workouts } = await FitTrackAPI.request("/user/export");
      const lines = [["Date", "Workout", "Category", "Exercise", "Set", "Reps", "Weight", "Duration (seconds)", "Session duration (seconds)"]];
      workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
          const logs = Array.isArray(exercise.setLogs) && exercise.setLogs.length
            ? exercise.setLogs.filter(set => set.completed)
            : [null];
          logs.forEach(set => lines.push([
            workout.date, workout.name, workout.category, exercise.exerciseName || exercise.name || "Exercise",
            set?.set || "", set?.reps ?? exercise.reps ?? "", set?.weight ?? exercise.weight ?? "",
            set?.duration ?? exercise.duration ?? "", workout.duration
          ]));
        });
      });
      const csv = lines.map(row => row.map(csvCell).join(",")).join("\r\n");
      download("fittrack-workouts.csv", csv, "text/csv;charset=utf-8");
    } catch (error) {
      message.textContent = error.message;
    }
  });

  document.querySelector("#import-json").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;
    message.textContent = "";
    try {
      if (file.size > 1024 * 1024) throw new Error("Backup files must be no larger than 1 MB.");
      const backup = JSON.parse(await file.text());
      const result = await FitTrackAPI.request("/user/import", { method: "POST", body: JSON.stringify(backup) });
      message.textContent = `${result.message} ${result.imported.workouts} workouts imported.`;
      event.target.value = "";
    } catch (error) {
      message.textContent = `Import failed: ${error.message}`;
    }
  });

  document.querySelector("#clear-data").addEventListener("click", async () => {
    if (!confirm("Permanently delete this account and all saved data? This cannot be undone.")) return;
    message.textContent = "";
    try {
      await FitTrackAPI.request("/user", { method: "DELETE" });
      FitTrackAPI.logout();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  function csvCell(value) {
    return `"${String(value ?? "").replaceAll('"', '""')}"`;
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  load();
})();
