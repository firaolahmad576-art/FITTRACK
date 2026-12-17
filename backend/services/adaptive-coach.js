const crypto = require("crypto");

const COPY = {
  it: {
    recovery: checkin => checkin.status === "Experiencing discomfort"
      ? "Hai segnalato fastidio. Evita i movimenti che lo peggiorano e considera il riposo; il programma non verrà modificato senza la tua conferma."
      : "Il tuo ultimo check-in segnala affaticamento importante. Considera una giornata di recupero; il programma non verrà modificato senza la tua conferma.",
    frequency: ({ actual, target, total }) => `Negli ultimi 28 giorni hai registrato ${total} allenamenti (media ${actual} a settimana), rispetto all'obiettivo di ${target}. Un obiettivo di ${actual} giorni potrebbe adattarsi meglio alla frequenza recente.`,
    insufficient: "Registra alcune sessioni per ricevere suggerimenti basati sulla tua attività reale. Nessuna modifica verrà applicata automaticamente."
  },
  en: {
    recovery: checkin => checkin.status === "Experiencing discomfort"
      ? "You reported discomfort. Avoid movements that make it worse and consider resting; your plan will not change without your confirmation."
      : "Your latest check-in reports substantial fatigue. Consider a recovery day; your plan will not change without your confirmation.",
    frequency: ({ actual, target, total }) => `You logged ${total} workouts in the last 28 days (an average of ${actual} per week), compared with your ${target}-day target. A ${actual}-day weekly goal may better match your recent routine.`,
    insufficient: "Log a few sessions to receive suggestions based on your actual activity. No changes will be applied automatically."
  },
  es: {
    recovery: checkin => checkin.status === "Experiencing discomfort"
      ? "Has indicado molestias. Evita los movimientos que las empeoren y considera descansar; el plan no cambiará sin tu confirmación."
      : "Tu último control indica fatiga importante. Considera descansar; el plan no cambiará sin tu confirmación.",
    frequency: ({ actual, target, total }) => `Has registrado ${total} entrenamientos en los últimos 28 días (una media de ${actual} por semana), frente a tu objetivo de ${target}. Un objetivo de ${actual} días podría adaptarse mejor a tu rutina reciente.`,
    insufficient: "Registra algunas sesiones para recibir sugerencias basadas en tu actividad real. No se aplicarán cambios automáticamente."
  },
  fr: {
    recovery: checkin => checkin.status === "Experiencing discomfort"
      ? "Vous avez signalé une gêne. Évitez les mouvements qui l'accentuent et envisagez de vous reposer ; votre programme ne changera pas sans votre accord."
      : "Votre dernier point signale une fatigue importante. Envisagez une journée de récupération ; votre programme ne changera pas sans votre accord.",
    frequency: ({ actual, target, total }) => `Vous avez enregistré ${total} séances au cours des 28 derniers jours (moyenne de ${actual} par semaine), contre un objectif de ${target}. Un objectif de ${actual} jours pourrait mieux correspondre à votre rythme récent.`,
    insufficient: "Enregistrez quelques séances pour recevoir des conseils fondés sur votre activité réelle. Aucun changement ne sera appliqué automatiquement."
  },
  de: {
    recovery: checkin => checkin.status === "Experiencing discomfort"
      ? "Du hast Beschwerden gemeldet. Vermeide Bewegungen, die sie verschlimmern, und erwäge eine Pause; dein Plan wird ohne Bestätigung nicht geändert."
      : "Dein letzter Check-in meldet starke Ermüdung. Erwäge einen Erholungstag; dein Plan wird ohne Bestätigung nicht geändert.",
    frequency: ({ actual, target, total }) => `Du hast in den letzten 28 Tagen ${total} Workouts protokolliert (durchschnittlich ${actual} pro Woche) gegenüber deinem Ziel von ${target}. Ein Wochenziel von ${actual} Tagen passt möglicherweise besser zu deinem aktuellen Rhythmus.`,
    insufficient: "Protokolliere einige Einheiten, um Empfehlungen auf Basis deiner tatsächlichen Aktivität zu erhalten. Änderungen werden nicht automatisch vorgenommen."
  }
};

function getAdaptiveRecommendation({ userId, preferences, workouts, checkin, now = new Date() }) {
  const recent = workouts.filter(workout => {
    const date = new Date(`${workout.date}T12:00:00`);
    const age = now.getTime() - date.getTime();
    return age >= 0 && age <= 28 * 24 * 60 * 60 * 1000;
  });
  const actual = Math.round(recent.length / 4 * 10) / 10;
  const language = Object.prototype.hasOwnProperty.call(COPY, preferences.language) ? preferences.language : "it";
  const fatigued = checkin && (
    checkin.status === "Very fatigued" ||
    checkin.status === "Experiencing discomfort" ||
    checkin.soreness === "High"
  );
  const checkinAge = checkin?.created_at ? now.getTime() - Date.parse(checkin.created_at) : 0;
  const checkinIsRecent = checkin && checkinAge >= 0 && checkinAge <= 72 * 60 * 60 * 1000;
  let recommendation;

  if (fatigued && checkinIsRecent) {
    recommendation = {
      type: "recovery",
      title: language === "it" ? "Dai priorità al recupero" : language === "es" ? "Prioriza la recuperación" : language === "fr" ? "Prioriser la récupération" : language === "de" ? "Erholung priorisieren" : "Prioritize recovery",
      reason: COPY[language].recovery(checkin),
      proposedDaysPerWeek: preferences.daysPerWeek
    };
  } else if (recent.length >= 4 && actual < preferences.daysPerWeek - 0.4) {
    const proposedDaysPerWeek = Math.max(1, Math.min(preferences.daysPerWeek - 1, Math.round(actual)));
    recommendation = {
      type: "adjust-frequency",
      title: language === "it" ? "Adatta la frequenza settimanale" : language === "es" ? "Ajusta la frecuencia semanal" : language === "fr" ? "Adapter la fréquence hebdomadaire" : language === "de" ? "Wochenfrequenz anpassen" : "Adjust weekly frequency",
      reason: COPY[language].frequency({ actual, target: preferences.daysPerWeek, total: recent.length }),
      proposedDaysPerWeek
    };
  } else {
    return {
      recommendation: null,
      message: COPY[language].insufficient,
      activity: { workoutsLast28Days: recent.length, averagePerWeek: actual, targetDaysPerWeek: preferences.daysPerWeek }
    };
  }

  const source = `${recommendation.type}:${recent.length}:${recent.map(item => item.date).join(",")}:${checkin?.created_at || ""}:${preferences.daysPerWeek}`;
  recommendation.id = crypto.createHash("sha256").update(`${userId}:${source}`).digest("hex").slice(0, 20);
  return {
    recommendation,
    message: recommendation.reason,
    activity: { workoutsLast28Days: recent.length, averagePerWeek: actual, targetDaysPerWeek: preferences.daysPerWeek }
  };
}

module.exports = { getAdaptiveRecommendation };
