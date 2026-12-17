const { buildUserContext } = require("./context");
const { systemPrompt } = require("./prompts");
const { getExerciseLibrary } = require("../training-plan");

const TEXT = {
  en: {
    noProgress: "There are no saved workouts in the last 28 days, so I cannot measure recent consistency yet.",
    progress: count => `Your saved history shows ${count} workout${count === 1 ? "" : "s"} in the last 28 days.`,
    noRecovery: "There is no saved recovery check-in yet. Add one in Muscle Recovery to include your reported fatigue.",
    recovery: checkin => `Your latest saved check-in is “${checkin.status}”${checkin.soreness ? `, with ${checkin.soreness.toLowerCase()} soreness` : ""}${checkin.muscles.length ? ` in ${checkin.muscles.join(", ")}` : ""}. Choose rest or light activity if you feel fatigued, and stop if you have pain.`,
    noPlan: "You do not have a saved training plan yet. Generate one from your preferences before choosing a planned session.",
    rest: day => `Your saved plan lists ${day.title.toLowerCase()} for today. You can rest or choose gentle mobility if comfortable.`,
    session: day => `Your saved plan lists “${day.workout.name}” for today (${day.workout.estimatedMinutes} minutes). It includes: ${day.workout.exercises.map(item => item.exerciseName).join(", ")}.`,
    exercise: item => `${item.name}: ${item.instructions} Muscles: ${item.muscles.join(", ")}. Equipment: ${item.equipment.join(", ")}.`,
    noExercise: "I could not find that exercise in your FITTRACK library, so I do not want to guess at its instructions.",
    unknown: "I can review your saved workout history, today's saved plan, recovery check-ins, or exercise-library instructions.",
    apiMissing: "AI API key not configured; answering from your saved FITTRACK data.",
    apiUnavailable: "AI service unavailable; answering from your saved FITTRACK data."
  },
  it: {
    noProgress: "Non risultano allenamenti salvati negli ultimi 28 giorni, quindi non posso ancora misurare la costanza recente.",
    progress: count => `La cronologia salvata mostra ${count} allenament${count === 1 ? "o" : "i"} negli ultimi 28 giorni.`,
    noRecovery: "Non risultano ancora check-in di recupero. Aggiungine uno in Recupero muscolare per includere il livello di fatica segnalato.",
    recovery: checkin => `L'ultimo check-in salvato indica: «${checkin.status}»${checkin.soreness ? `, con indolenzimento ${checkin.soreness.toLowerCase()}` : ""}${checkin.muscles.length ? ` a ${checkin.muscles.join(", ")}` : ""}. Scegli riposo o attività leggera se ti senti affaticato e fermati in caso di dolore.`,
    noPlan: "Non hai ancora un piano di allenamento salvato. Generane uno in base alle tue preferenze prima di scegliere una sessione pianificata.",
    rest: day => `Il piano salvato indica «${day.title.toLowerCase()}» per oggi. Puoi riposare o fare mobilità leggera se ti senti a tuo agio.`,
    session: day => `Il piano salvato indica «${day.workout.name}» per oggi (${day.workout.estimatedMinutes} minuti). Include: ${day.workout.exercises.map(item => item.exerciseName).join(", ")}.`,
    exercise: item => `${item.name}: ${item.instructions} Muscoli: ${item.muscles.join(", ")}. Attrezzatura: ${item.equipment.join(", ")}.`,
    noExercise: "Non trovo questo esercizio nella libreria FITTRACK, quindi non voglio inventarne le istruzioni.",
    unknown: "Posso consultare la cronologia degli allenamenti, il piano salvato per oggi, i check-in di recupero o le istruzioni degli esercizi.",
    apiMissing: "Chiave API AI non configurata; rispondo usando i dati FITTRACK salvati.",
    apiUnavailable: "Servizio AI non disponibile; rispondo usando i dati FITTRACK salvati."
  },
  es: {
    noProgress: "No hay entrenamientos guardados en los últimos 28 días, así que todavía no puedo medir la constancia reciente.",
    progress: count => `Tu historial guardado muestra ${count} entrenamiento${count === 1 ? "" : "s"} en los últimos 28 días.`,
    noRecovery: "Todavía no hay un registro de recuperación. Añade uno en Recuperación muscular para incluir la fatiga que has indicado.",
    recovery: checkin => `Tu último registro guardado indica «${checkin.status}»${checkin.soreness ? `, con agujetas ${checkin.soreness.toLowerCase()}` : ""}${checkin.muscles.length ? ` en ${checkin.muscles.join(", ")}` : ""}. Elige descanso o actividad ligera si tienes fatiga y detente si sientes dolor.`,
    noPlan: "Todavía no tienes un plan de entrenamiento guardado. Genera uno según tus preferencias antes de elegir una sesión planificada.",
    rest: day => `Tu plan guardado indica «${day.title.toLowerCase()}» para hoy. Puedes descansar o hacer movilidad suave si te resulta cómodo.`,
    session: day => `Tu plan guardado indica «${day.workout.name}» para hoy (${day.workout.estimatedMinutes} minutos). Incluye: ${day.workout.exercises.map(item => item.exerciseName).join(", ")}.`,
    exercise: item => `${item.name}: ${item.instructions} Músculos: ${item.muscles.join(", ")}. Equipo: ${item.equipment.join(", ")}.`,
    noExercise: "No encuentro ese ejercicio en la biblioteca de FITTRACK, así que no quiero inventar instrucciones.",
    unknown: "Puedo consultar tu historial de entrenamientos, el plan guardado para hoy, los registros de recuperación o las instrucciones de ejercicios.",
    apiMissing: "No hay una clave API de IA configurada; respondo con tus datos guardados de FITTRACK.",
    apiUnavailable: "El servicio de IA no está disponible; respondo con tus datos guardados de FITTRACK."
  },
  fr: {
    noProgress: "Aucune séance n'est enregistrée pour les 28 derniers jours ; je ne peux donc pas encore mesurer votre régularité récente.",
    progress: count => `Votre historique enregistré indique ${count} séance${count === 1 ? "" : "s"} au cours des 28 derniers jours.`,
    noRecovery: "Aucun bilan de récupération n'est encore enregistré. Ajoutez-en un dans Récupération musculaire pour inclure votre fatigue déclarée.",
    recovery: checkin => `Votre dernier bilan indique « ${checkin.status} »${checkin.soreness ? `, avec des courbatures ${checkin.soreness.toLowerCase()}` : ""}${checkin.muscles.length ? ` aux ${checkin.muscles.join(", ")}` : ""}. Privilégiez le repos ou une activité légère en cas de fatigue et arrêtez-vous en cas de douleur.`,
    noPlan: "Vous n'avez pas encore de programme enregistré. Générez-en un selon vos préférences avant de choisir une séance planifiée.",
    rest: day => `Votre programme enregistré indique « ${day.title.toLowerCase()} » aujourd'hui. Vous pouvez vous reposer ou faire une mobilité douce si cela vous convient.`,
    session: day => `Votre programme enregistré indique « ${day.workout.name} » aujourd'hui (${day.workout.estimatedMinutes} minutes). Il comprend : ${day.workout.exercises.map(item => item.exerciseName).join(", ")}.`,
    exercise: item => `${item.name} : ${item.instructions} Muscles : ${item.muscles.join(", ")}. Équipement : ${item.equipment.join(", ")}.`,
    noExercise: "Je ne trouve pas cet exercice dans la bibliothèque FITTRACK et préfère ne pas inventer d'instructions.",
    unknown: "Je peux consulter votre historique d'entraînement, le programme enregistré pour aujourd'hui, vos bilans de récupération ou les instructions des exercices.",
    apiMissing: "Clé API d'IA non configurée ; réponse basée sur vos données FITTRACK enregistrées.",
    apiUnavailable: "Service d'IA indisponible ; réponse basée sur vos données FITTRACK enregistrées."
  },
  de: {
    noProgress: "Für die letzten 28 Tage sind keine Workouts gespeichert. Daher kann ich deine aktuelle Regelmäßigkeit noch nicht messen.",
    progress: count => `Dein gespeicherter Verlauf zeigt ${count} Workout${count === 1 ? "" : "s"} in den letzten 28 Tagen.`,
    noRecovery: "Es gibt noch keinen gespeicherten Erholungs-Check-in. Füge unter Muskelerholung einen hinzu, damit deine gemeldete Ermüdung berücksichtigt wird.",
    recovery: checkin => `Dein letzter gespeicherter Check-in lautet „${checkin.status}“${checkin.soreness ? `, mit ${checkin.soreness.toLowerCase()} Muskelkater` : ""}${checkin.muscles.length ? ` in ${checkin.muscles.join(", ")}` : ""}. Wähle bei Müdigkeit Ruhe oder leichte Bewegung und höre bei Schmerzen auf.`,
    noPlan: "Du hast noch keinen Trainingsplan gespeichert. Erstelle zuerst anhand deiner Einstellungen einen Plan.",
    rest: day => `Dein gespeicherter Plan sieht heute „${day.title}“ vor. Du kannst dich ausruhen oder sanfte Mobilität machen, wenn es sich gut anfühlt.`,
    session: day => `Dein gespeicherter Plan sieht heute „${day.workout.name}“ vor (${day.workout.estimatedMinutes} Minuten). Enthalten sind: ${day.workout.exercises.map(item => item.exerciseName).join(", ")}.`,
    exercise: item => `${item.name}: ${item.instructions} Muskeln: ${item.muscles.join(", ")}. Ausrüstung: ${item.equipment.join(", ")}.`,
    noExercise: "Diese Übung finde ich nicht in der FITTRACK-Bibliothek und möchte keine Anleitung erfinden.",
    unknown: "Ich kann deinen gespeicherten Trainingsverlauf, den heutigen Plan, Erholungs-Check-ins oder Übungsanleitungen nachsehen.",
    apiMissing: "Kein KI-API-Schlüssel konfiguriert; Antwort anhand deiner gespeicherten FITTRACK-Daten.",
    apiUnavailable: "KI-Dienst nicht verfügbar; Antwort anhand deiner gespeicherten FITTRACK-Daten."
  }
};

const INTENT_WORDS = {
  progress: ["progress", "consistency", "activity", "progres", "costanza", "actividad", "constancia", "régularité", "activité", "fortschritt", "regelmäßigkeit"],
  recovery: ["recovery", "tired", "fatigue", "recupero", "stanchezza", "recuperación", "cansancio", "récupération", "fatigué", "erholung", "müde", "ermüdung"],
  plan: ["workout", "train", "session", "today", "allenamento", "allenarmi", "oggi", "entrenamiento", "entrenar", "hoy", "séance", "entraîner", "aujourd'hui", "entraînement", "workout", "trainieren", "heute", "training"],
  exercise: ["exercise", "how do i", "form", "esercizio", "come si", "ejercicio", "cómo", "exercice", "comment", "übung", "wie mache"]
};

function findIntent(lower, words) {
  return words.some(word => lower.includes(word));
}

function makeLocalReply(context, message) {
  const language = TEXT[context.preferences.language] ? context.preferences.language : "en";
  const t = TEXT[language];
  const lower = message.toLocaleLowerCase();
  const now = new Date();
  if (findIntent(lower, INTENT_WORDS.progress)) {
    const count = context.recentWorkoutCount;
    return count ? t.progress(count) : t.noProgress;
  }
  if (findIntent(lower, INTENT_WORDS.recovery)) {
    return context.fatigueCheckins[0] ? t.recovery(context.fatigueCheckins[0]) : t.noRecovery;
  }
  if (findIntent(lower, INTENT_WORDS.exercise)) {
    const catalog = getExerciseLibrary();
    const exercises = [...catalog, ...context.customExercises.map(item => ({
      ...item,
      instructions: item.description || ""
    }))];
    const match = exercises.find(item => lower.includes(item.name.toLocaleLowerCase()));
    return match && match.instructions ? t.exercise(match) : t.noExercise;
  }
  if (findIntent(lower, INTENT_WORDS.plan)) {
    if (!context.plan || !Array.isArray(context.plan.schedule)) return t.noPlan;
    const today = now.toISOString().slice(0, 10);
    const day = context.plan.schedule.find(item => item.date === today);
    if (!day) return t.noPlan;
    return day.restDay ? t.rest(day) : t.session(day);
  }
  return t.unknown;
}

async function requestAIReply(message, context) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: `${systemPrompt(context.preferences.language)} Saved user context: ${JSON.stringify(context)}` },
          { role: "user", content: message }
        ],
        temperature: 0.6
      })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function generateCoachReply(userId, message) {
  const context = buildUserContext(userId);
  if (process.env.OPENAI_API_KEY) {
    const text = await requestAIReply(message, context);
    if (text) return { text, aiConfigured: true, warning: null };
    return {
      text: makeLocalReply(context, message),
      aiConfigured: false,
      warning: TEXT[context.preferences.language]?.apiUnavailable || TEXT.en.apiUnavailable
    };
  }
  return {
    text: makeLocalReply(context, message),
    aiConfigured: false,
    warning: TEXT[context.preferences.language]?.apiMissing || TEXT.en.apiMissing
  };
}

module.exports = { generateCoachReply, makeLocalReply };
