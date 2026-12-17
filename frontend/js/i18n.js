(() => {
  const LANGUAGES = ["it", "en", "es", "fr", "de"];
  const WORDS = {
    "YOUR TRAINING, ORGANIZED": ["IL TUO ALLENAMENTO, ORGANIZZATO", "YOUR TRAINING, ORGANIZED", "TU ENTRENAMIENTO, ORGANIZADO", "VOTRE ENTRAÎNEMENT, ORGANISÉ", "DEIN TRAINING, ORGANISIERT"],
    "Build strength.": ["Costruisci forza.", "Build strength.", "Desarrolla fuerza.", "Développez votre force.", "Baue Kraft auf."],
    "Track progress.": ["Monitora i progressi.", "Track progress.", "Sigue tu progreso.", "Suivez vos progrès.", "Verfolge deinen Fortschritt."],
    "Plan workouts, understand recovery, and stay consistent with a training system built around real data.": ["Pianifica gli allenamenti, monitora il recupero e mantieni la costanza con dati reali.", "Plan workouts, understand recovery, and stay consistent with a training system built around real data.", "Planifica entrenamientos, comprende la recuperación y mantén la constancia con datos reales.", "Planifiez vos séances, suivez votre récupération et restez régulier grâce à des données réelles.", "Plane Workouts, verfolge deine Erholung und bleibe mit echten Daten konsequent."],
    "Get Started": ["Inizia", "Get Started", "Comenzar", "Commencer", "Loslegen"],
    "Login": ["Accedi", "Login", "Iniciar sesión", "Connexion", "Anmelden"],
    "Create account": ["Crea un account", "Create account", "Crear cuenta", "Créer un compte", "Konto erstellen"],
    "Create your account": ["Crea il tuo account", "Create your account", "Crea tu cuenta", "Créez votre compte", "Erstelle dein Konto"],
    "Create Account": ["Crea account", "Create Account", "Crear cuenta", "Créer un compte", "Konto erstellen"],
    "Welcome back": ["Bentornato", "Welcome back", "Te damos la bienvenida", "Bon retour", "Willkommen zurück"],
    "Name": ["Nome", "Name", "Nombre", "Nom", "Name"],
    "Email": ["Email", "Email", "Correo electrónico", "E-mail", "E-Mail"],
    "Password": ["Password", "Password", "Contraseña", "Mot de passe", "Passwort"],
    "Confirm password": ["Conferma password", "Confirm password", "Confirmar contraseña", "Confirmer le mot de passe", "Passwort bestätigen"],
    "Forgot password?": ["Password dimenticata?", "Forgot password?", "¿Olvidaste tu contraseña?", "Mot de passe oublié ?", "Passwort vergessen?"],
    "New to FITTRACK? ": ["Nuovo su FITTRACK? ", "New to FITTRACK? ", "¿Nuevo en FITTRACK? ", "Nouveau sur FITTRACK ? ", "Neu bei FITTRACK? "],
    "Already have an account? ": ["Hai già un account? ", "Already have an account? ", "¿Ya tienes una cuenta? ", "Vous avez déjà un compte ? ", "Hast du bereits ein Konto? "],
    "Personalize FITTRACK": ["Personalizza FITTRACK", "Personalize FITTRACK", "Personaliza FITTRACK", "Personnalisez FITTRACK", "FITTRACK personalisieren"],
    "YOUR PLAN STARTS HERE": ["IL TUO PROGRAMMA INIZIA QUI", "YOUR PLAN STARTS HERE", "TU PLAN EMPIEZA AQUÍ", "VOTRE PROGRAMME COMMENCE ICI", "DEIN PLAN BEGINNT HIER"],
    "Personalize your training": ["Personalizza il tuo allenamento", "Personalize your training", "Personaliza tu entrenamiento", "Personnalisez votre entraînement", "Gestalte dein Training"],
    "What is your current fitness level?": ["Qual è il tuo livello attuale?", "What is your current fitness level?", "¿Cuál es tu nivel actual?", "Quel est votre niveau actuel ?", "Wie ist dein aktuelles Fitnesslevel?"],
    "Beginner": ["Principiante", "Beginner", "Principiante", "Débutant", "Anfänger"],
    "Intermediate": ["Intermedio", "Intermediate", "Intermedio", "Intermédiaire", "Fortgeschritten"],
    "Advanced": ["Avanzato", "Advanced", "Avanzado", "Avancé", "Erfahren"],
    "New to regular training or building a foundation.": ["Alle prime esperienze o stai costruendo le basi.", "New to regular training or building a foundation.", "Estás empezando o construyendo una base.", "Vous débutez ou construisez vos bases.", "Du beginnst gerade oder baust eine Grundlage auf."],
    "Comfortable with consistent training and common movements.": ["Ti alleni con regolarità e conosci i movimenti comuni.", "Comfortable with consistent training and common movements.", "Tienes constancia y conoces los movimientos habituales.", "Vous vous entraînez régulièrement et maîtrisez les mouvements courants.", "Du trainierst regelmäßig und kennst grundlegende Bewegungen."],
    "Experienced and ready for more structured training.": ["Hai esperienza e sei pronto per un programma strutturato.", "Experienced and ready for more structured training.", "Tienes experiencia y estás listo para un plan estructurado.", "Vous avez de l'expérience et souhaitez un programme structuré.", "Du bist erfahren und bereit für ein strukturierteres Training."],
    "What kind of training do you enjoy?": ["Quale tipo di allenamento preferisci?", "What kind of training do you enjoy?", "¿Qué tipo de entrenamiento te gusta?", "Quel type d'entraînement préférez-vous ?", "Welche Trainingsart macht dir Spaß?"],
    "Gym": ["Palestra", "Gym", "Gimnasio", "Salle de sport", "Fitnessstudio"],
    "Calisthenics": ["Calisthenics", "Calistenia", "Calistenia", "Calisthénie", "Calisthenics"],
    "Home workouts": ["Allenamento a casa", "Home workouts", "Entrenamiento en casa", "Entraînement à domicile", "Training zu Hause"],
    "Bodyweight training": ["Corpo libero", "Bodyweight training", "Peso corporal", "Poids du corps", "Körpergewichtstraining"],
    "General fitness": ["Forma fisica generale", "General fitness", "Forma física general", "Condition physique générale", "Allgemeine Fitness"],
    "Mixed training": ["Allenamento misto", "Mixed training", "Entrenamiento mixto", "Entraînement mixte", "Gemischtes Training"],
    "What would you like to work towards?": ["Quali obiettivi vuoi raggiungere?", "What would you like to work towards?", "¿Qué objetivos quieres alcanzar?", "Quels objectifs souhaitez-vous atteindre ?", "Welche Ziele möchtest du erreichen?"],
    "Strength": ["Forza", "Strength", "Fuerza", "Force", "Kraft"],
    "Endurance": ["Resistenza", "Endurance", "Resistencia", "Endurance", "Ausdauer"],
    "Athletic performance": ["Preparazione atletica", "Athletic performance", "Rendimiento deportivo", "Performance sportive", "Sportliche Leistung"],
    "Calisthenics skills": ["Abilità calisthenics", "Calisthenics skills", "Habilidades de calistenia", "Compétences en calisthénie", "Calisthenics-Fähigkeiten"],
    "Consistency": ["Costanza", "Consistency", "Constancia", "Régularité", "Beständigkeit"],
    "Mobility": ["Mobilità", "Mobility", "Movilidad", "Mobilité", "Beweglichkeit"],
    "How many days per week can you train?": ["Quanti giorni a settimana puoi allenarti?", "How many days per week can you train?", "¿Cuántos días por semana puedes entrenar?", "Combien de jours par semaine pouvez-vous vous entraîner ?", "Wie viele Tage pro Woche kannst du trainieren?"],
    "How much time can you spend per session?": ["Quanto tempo puoi dedicare a ogni sessione?", "How much time can you spend per session?", "¿Cuánto tiempo puedes dedicar a cada sesión?", "Combien de temps pouvez-vous consacrer à chaque séance ?", "Wie viel Zeit hast du pro Einheit?"],
    "Preferred training days (optional)": ["Giorni preferiti (facoltativi)", "Preferred training days (optional)", "Días preferidos (opcional)", "Jours préférés (facultatif)", "Bevorzugte Trainingstage (optional)"],
    "If none are selected, sessions are balanced across the week.": ["Se non selezioni giorni, le sessioni saranno distribuite nella settimana.", "If none are selected, sessions are balanced across the week.", "Si no eliges días, las sesiones se distribuirán durante la semana.", "Sans sélection, les séances seront réparties sur la semaine.", "Ohne Auswahl werden die Einheiten über die Woche verteilt."],
    "What equipment can you use?": ["Quale attrezzatura puoi usare?", "What equipment can you use?", "¿Qué equipo puedes usar?", "Quel équipement pouvez-vous utiliser ?", "Welche Ausrüstung kannst du nutzen?"],
    "No equipment": ["Nessuna attrezzatura", "No equipment", "Sin equipo", "Sans équipement", "Keine Ausrüstung"],
    "Dumbbells": ["Manubri", "Dumbbells", "Mancuernas", "Haltères", "Kurzhanteln"],
    "Barbell": ["Bilanciere", "Barbell", "Barra", "Barre", "Langhantel"],
    "Bench": ["Panca", "Bench", "Banco", "Banc", "Bank"],
    "Resistance bands": ["Elastici", "Resistance bands", "Bandas elásticas", "Bandes de résistance", "Widerstandsbänder"],
    "Pull-up bar": ["Sbarra per trazioni", "Pull-up bar", "Barra de dominadas", "Barre de traction", "Klimmzugstange"],
    "Gym machines": ["Macchine da palestra", "Gym machines", "Máquinas de gimnasio", "Machines de musculation", "Fitnessgeräte"],
    "Gym equipment": ["Attrezzatura da palestra", "Gym equipment", "Equipo de gimnasio", "Équipement de salle", "Fitnessgeräte"],
    "Other equipment (optional)": ["Altra attrezzatura (facoltativa)", "Other equipment (optional)", "Otro equipo (opcional)", "Autre équipement (facultatif)", "Weitere Ausrüstung (optional)"],
    "Movements you prefer to avoid (optional)": ["Movimenti da evitare (facoltativo)", "Movements you prefer to avoid (optional)", "Movimientos que prefieres evitar (opcional)", "Mouvements à éviter (facultatif)", "Bewegungen, die du vermeiden möchtest (optional)"],
    "No medical details needed. This is only used to filter your generated exercises.": ["Non servono dettagli medici. Useremo queste indicazioni solo per filtrare gli esercizi.", "No medical details needed. This is only used to filter your generated exercises.", "No hace falta indicar datos médicos. Solo se usarán para filtrar ejercicios.", "Aucun détail médical n'est nécessaire. Ces indications servent uniquement à filtrer les exercices.", "Keine medizinischen Angaben nötig. Dies filtert nur deine Übungen."],
    "Review your preferences": ["Riepilogo delle preferenze", "Review your preferences", "Revisa tus preferencias", "Vérifiez vos préférences", "Überprüfe deine Einstellungen"],
    "Edit training style": ["Modifica il tipo di allenamento", "Edit training style", "Editar tipo de entrenamiento", "Modifier le type d'entraînement", "Trainingsart bearbeiten"],
    "Edit goals": ["Modifica gli obiettivi", "Edit goals", "Editar objetivos", "Modifier les objectifs", "Ziele bearbeiten"],
    "Edit availability": ["Modifica la disponibilità", "Edit availability", "Editar disponibilidad", "Modifier la disponibilité", "Verfügbarkeit bearbeiten"],
    "Edit equipment": ["Modifica l'attrezzatura", "Edit equipment", "Editar equipo", "Modifier l'équipement", "Ausrüstung bearbeiten"],
    "Continue": ["Continua", "Continue", "Continuar", "Continuer", "Weiter"],
    "Generate my plan": ["Genera il mio programma", "Generate my plan", "Generar mi plan", "Générer mon programme", "Meinen Plan erstellen"],
    "Use recommended defaults": ["Usa le impostazioni consigliate", "Use recommended defaults", "Usar valores recomendados", "Utiliser les paramètres recommandés", "Empfohlene Standardwerte verwenden"],
    "Back": ["Schiena", "Back", "Espalda", "Dos", "Rücken"],
    "Chest": ["Petto", "Chest", "Pecho", "Poitrine", "Brust"],
    "Shoulders": ["Spalle", "Shoulders", "Hombros", "Épaules", "Schultern"],
    "Biceps": ["Bicipiti", "Biceps", "Bíceps", "Biceps", "Bizeps"],
    "Triceps": ["Tricipiti", "Triceps", "Tríceps", "Triceps", "Trizeps"],
    "Quadriceps": ["Quadricipiti", "Quadriceps", "Cuádriceps", "Quadriceps", "Quadrizeps"],
    "Hamstrings": ["Femorali", "Hamstrings", "Isquiotibiales", "Ischio-jambiers", "Oberschenkelrückseite"],
    "Glutes": ["Glutei", "Glutes", "Glúteos", "Fessiers", "Gesäß"],
    "Calves": ["Polpacci", "Calves", "Pantorrillas", "Mollets", "Waden"],
    "Core": ["Core", "Core", "Core", "Gainage", "Rumpf"],
    "Forearms": ["Avambracci", "Forearms", "Antebrazos", "Avant-bras", "Unterarme"],
    "Full body": ["Corpo completo", "Full body", "Cuerpo completo", "Corps entier", "Ganzkörper"],
    "Dashboard": ["Dashboard", "Dashboard", "Panel", "Tableau de bord", "Übersicht"],
    "My Plan": ["Il mio programma", "My Plan", "Mi plan", "Mon programme", "Mein Plan"],
    "Calendar": ["Calendario", "Calendar", "Calendario", "Calendrier", "Kalender"],
    "Add Workout": ["Aggiungi allenamento", "Add Workout", "Añadir entrenamiento", "Ajouter une séance", "Workout hinzufügen"],
    "Exercise Library": ["Libreria esercizi", "Exercise Library", "Biblioteca de ejercicios", "Bibliothèque d'exercices", "Übungsbibliothek"],
    "Workout History": ["Storico allenamenti", "Workout History", "Historial de entrenamientos", "Historique des séances", "Trainingsverlauf"],
    "Muscle Recovery": ["Recupero muscolare", "Muscle Recovery", "Recuperación muscular", "Récupération musculaire", "Muskelerholung"],
    "AI Coach": ["Coach AI", "AI Coach", "Entrenador IA", "Coach IA", "KI-Coach"],
    "Statistics": ["Statistiche", "Statistics", "Estadísticas", "Statistiques", "Statistiken"],
    "Adaptive Coach": ["Coach adattivo", "Adaptive Coach", "Entrenador adaptativo", "Coach adaptatif", "Adaptiver Coach"],
    "Settings": ["Impostazioni", "Settings", "Configuración", "Paramètres", "Einstellungen"],
    "Toggle theme": ["Cambia tema", "Toggle theme", "Cambiar tema", "Changer de thème", "Design wechseln"],
    "Logout": ["Esci", "Logout", "Cerrar sesión", "Déconnexion", "Abmelden"],
    "Your dashboard": ["La tua dashboard", "Your dashboard", "Tu panel", "Votre tableau de bord", "Deine Übersicht"],
    "Log an outside workout": ["Registra un allenamento libero", "Log an outside workout", "Registrar otro entrenamiento", "Enregistrer une séance libre", "Freies Training protokollieren"],
    "Weekly activity": ["Attività settimanale", "Weekly activity", "Actividad semanal", "Activité hebdomadaire", "Wochenaktivität"],
    "Upcoming sessions": ["Prossime sessioni", "Upcoming sessions", "Próximas sesiones", "Prochaines séances", "Bevorstehende Einheiten"],
    "Recent workouts": ["Allenamenti recenti", "Recent workouts", "Entrenamientos recientes", "Séances récentes", "Letzte Workouts"],
    "Keep moving": ["Continua a muoverti", "Keep moving", "Sigue en movimiento", "Continuez à bouger", "Bleib in Bewegung"],
    "Open calendar": ["Apri calendario", "Open calendar", "Abrir calendario", "Ouvrir le calendrier", "Kalender öffnen"],
    "Explore exercises": ["Esplora gli esercizi", "Explore exercises", "Explorar ejercicios", "Explorer les exercices", "Übungen entdecken"],
    "Check muscle recovery": ["Controlla il recupero", "Check muscle recovery", "Revisar recuperación muscular", "Vérifier la récupération", "Muskelerholung prüfen"],
    "Ask the FITTRACK coach": ["Chiedi al coach FITTRACK", "Ask the FITTRACK coach", "Pregunta al entrenador FITTRACK", "Demander au coach FITTRACK", "FITTRACK-Coach fragen"],
    "Rest and recover": ["Riposa e recupera", "Rest and recover", "Descansa y recupérate", "Reposez-vous et récupérez", "Erhole dich"],
    "Recovery day": ["Giorno di recupero", "Recovery day", "Día de recuperación", "Jour de récupération", "Regenerationstag"],
    "Rest day": ["Giorno di riposo", "Rest day", "Día de descanso", "Jour de repos", "Ruhetag"],
    "View my plan": ["Visualizza il programma", "View my plan", "Ver mi plan", "Voir mon programme", "Meinen Plan ansehen"],
    "Start workout": ["Inizia allenamento", "Start workout", "Iniciar entrenamiento", "Commencer la séance", "Training starten"],
    "Start guided workout": ["Inizia allenamento guidato", "Start guided workout", "Iniciar entrenamiento guiado", "Commencer la séance guidée", "Geführtes Training starten"],
    "Complete set": ["Completa serie", "Complete set", "Completar serie", "Terminer la série", "Satz abschließen"],
    "Complete workout": ["Completa allenamento", "Complete workout", "Completar entrenamiento", "Terminer la séance", "Training abschließen"],
    "Pause": ["Pausa", "Pause", "Pausa", "Pause", "Pause"],
    "Resume": ["Riprendi", "Resume", "Reanudar", "Reprendre", "Fortsetzen"],
    "Previous": ["Precedente", "Previous", "Anterior", "Précédent", "Zurück"],
    "Skip exercise": ["Salta esercizio", "Skip exercise", "Omitir ejercicio", "Passer l'exercice", "Übung überspringen"],
    "Replace exercise": ["Sostituisci esercizio", "Replace exercise", "Sustituir ejercicio", "Remplacer l'exercice", "Übung ersetzen"],
    "Choose an equivalent exercise": ["Scegli un esercizio equivalente", "Choose an equivalent exercise", "Elige un ejercicio equivalente", "Choisir un exercice équivalent", "Gleichwertige Übung wählen"],
    "Exercise Library": ["Libreria esercizi", "Exercise Library", "Biblioteca de ejercicios", "Bibliothèque d'exercices", "Übungsbibliothek"],
    "Search exercises": ["Cerca esercizi", "Search exercises", "Buscar ejercicios", "Rechercher des exercices", "Übungen suchen"],
    "All categories": ["Tutte le categorie", "All categories", "Todas las categorías", "Toutes les catégories", "Alle Kategorien"],
    "All muscle groups": ["Tutti i gruppi muscolari", "All muscle groups", "Todos los grupos musculares", "Tous les groupes musculaires", "Alle Muskelgruppen"],
    "Any equipment": ["Qualsiasi attrezzatura", "Any equipment", "Cualquier equipo", "Tout équipement", "Beliebige Ausrüstung"],
    "All levels": ["Tutti i livelli", "All levels", "Todos los niveles", "Tous les niveaux", "Alle Level"],
    "View details": ["Dettagli", "View details", "Ver detalles", "Voir les détails", "Details ansehen"],
    "Close details": ["Chiudi dettagli", "Close details", "Cerrar detalles", "Fermer les détails", "Details schließen"],
    "Step-by-step": ["Istruzioni passo dopo passo", "Step-by-step", "Instrucciones paso a paso", "Instructions étape par étape", "Schritt für Schritt"],
    "Common mistakes": ["Errori comuni", "Common mistakes", "Errores comunes", "Erreurs courantes", "Häufige Fehler"],
    "No exercises match these filters.": ["Nessun esercizio corrisponde ai filtri.", "No exercises match these filters.", "Ningún ejercicio coincide con estos filtros.", "Aucun exercice ne correspond à ces filtres.", "Keine Übung entspricht diesen Filtern."],
    "Add Workout": ["Aggiungi allenamento", "Add Workout", "Añadir entrenamiento", "Ajouter une séance", "Workout hinzufügen"],
    "NEW SESSION": ["NUOVA SESSIONE", "NEW SESSION", "NUEVA SESIÓN", "NOUVELLE SÉANCE", "NEUE EINHEIT"],
    "Workout name": ["Nome allenamento", "Workout name", "Nombre del entrenamiento", "Nom de la séance", "Workoutname"],
    "Training category": ["Categoria allenamento", "Training category", "Categoría de entrenamiento", "Catégorie d'entraînement", "Trainingskategorie"],
    "Duration (minutes)": ["Durata (minuti)", "Duration (minutes)", "Duración (minutos)", "Durée (minutes)", "Dauer (Minuten)"],
    "Exercises": ["Esercizi", "Exercises", "Ejercicios", "Exercices", "Übungen"],
    "Workout timer": ["Timer allenamento", "Workout timer", "Temporizador", "Minuteur d'entraînement", "Workout-Timer"],
    "Exercise stopwatch": ["Cronometro esercizio", "Exercise stopwatch", "Cronómetro del ejercicio", "Chronomètre d'exercice", "Übungsstoppuhr"],
    "Countdown seconds": ["Conto alla rovescia (secondi)", "Countdown seconds", "Cuenta atrás (segundos)", "Compte à rebours (secondes)", "Countdown (Sekunden)"],
    "Start": ["Avvia", "Start", "Iniciar", "Démarrer", "Start"],
    "Reset": ["Azzera", "Reset", "Reiniciar", "Réinitialiser", "Zurücksetzen"],
    "Start hold": ["Avvia timer", "Start hold", "Iniciar temporizador", "Démarrer le minuteur", "Timer starten"],
    "Notes": ["Note", "Notes", "Notas", "Notes", "Notizen"],
    "Save Workout": ["Salva allenamento", "Save Workout", "Guardar entrenamiento", "Enregistrer la séance", "Workout speichern"],
    "TODAY'S PLAN": ["PROGRAMMA DI OGGI", "TODAY'S PLAN", "PLAN DE HOY", "PROGRAMME DU JOUR", "HEUTIGER PLAN"],
    "Log manually instead": ["Registra manualmente", "Log manually instead", "Registrar manualmente", "Saisir manuellement", "Stattdessen manuell erfassen"],
    "Workout exercises": ["Esercizi dell'allenamento", "Workout exercises", "Ejercicios", "Exercices de la séance", "Workout-Übungen"],
    "Your progress is saved on this device so you can resume if you leave.": ["I progressi vengono salvati su questo dispositivo e potrai riprendere in seguito.", "Your progress is saved on this device so you can resume if you leave.", "Tu progreso se guarda en este dispositivo para que puedas continuar después.", "Votre progression est enregistrée sur cet appareil afin de reprendre plus tard.", "Dein Fortschritt wird auf diesem Gerät gespeichert, damit du später fortfahren kannst."],
    "SESSION SAVED": ["SESSIONE SALVATA", "SESSION SAVED", "SESIÓN GUARDADA", "SÉANCE ENREGISTRÉE", "EINHEIT GESPEICHERT"],
    "Workout complete": ["Allenamento completato", "Workout complete", "Entrenamiento completado", "Séance terminée", "Training abgeschlossen"],
    "View workout history": ["Visualizza storico allenamenti", "View workout history", "Ver historial de entrenamientos", "Voir l'historique", "Trainingsverlauf ansehen"],
    "Back to dashboard": ["Torna alla dashboard", "Back to dashboard", "Volver al panel", "Retour au tableau de bord", "Zur Übersicht"],
    "MOVEMENT DATABASE": ["DATABASE DEI MOVIMENTI", "MOVEMENT DATABASE", "BASE DE DATOS DE MOVIMIENTOS", "BASE DE MOUVEMENTS", "BEWEGUNGSDATENBANK"],
    "Exercise Library": ["Libreria esercizi", "Exercise Library", "Biblioteca de ejercicios", "Bibliothèque d'exercices", "Übungsbibliothek"],
    "Custom Exercise": ["Esercizio personalizzato", "Custom Exercise", "Ejercicio personalizado", "Exercice personnalisé", "Eigene Übung"],
    "All categories": ["Tutte le categorie", "All categories", "Todas las categorías", "Toutes les catégories", "Alle Kategorien"],
    "All muscle groups": ["Tutti i gruppi muscolari", "All muscle groups", "Todos los grupos musculares", "Tous les groupes musculaires", "Alle Muskelgruppen"],
    "Any equipment": ["Qualsiasi attrezzatura", "Any equipment", "Cualquier equipo", "Tout équipement", "Beliebige Ausrüstung"],
    "All levels": ["Tutti i livelli", "All levels", "Todos los niveles", "Tous les niveaux", "Alle Level"],
    "Muscles": ["Muscoli", "Muscles", "Músculos", "Muscles", "Muskeln"],
    "Equipment": ["Attrezzatura", "Equipment", "Equipo", "Équipement", "Ausrüstung"],
    "Difficulty": ["Difficoltà", "Difficulty", "Dificultad", "Difficulté", "Schwierigkeit"],
    "Suggested dose": ["Dose consigliata", "Suggested dose", "Dosis recomendada", "Dose suggérée", "Empfohlener Umfang"],
    "MOVEMENT DATABASE": ["DATABASE DEI MOVIMENTI", "MOVEMENT DATABASE", "BASE DE DATOS DE MOVIMIENTOS", "BASE DE MOUVEMENTS", "BEWEGUNGSDATENBANK"],
    "TRAINING PLAN": ["PROGRAMMA DI ALLENAMENTO", "TRAINING PLAN", "PLAN DE ENTRENAMIENTO", "PROGRAMME D'ENTRAÎNEMENT", "TRAININGSPLAN"],
    "Calendar": ["Calendario", "Calendar", "Calendario", "Calendrier", "Kalender"],
    "Completed": ["Completato", "Completed", "Completado", "Terminé", "Abgeschlossen"],
    "No workout scheduled.": ["Nessun allenamento programmato.", "No workout scheduled.", "No hay entrenamiento programado.", "Aucune séance prévue.", "Kein Training geplant."],
    "Workout History": ["Storico allenamenti", "Workout History", "Historial de entrenamientos", "Historique des séances", "Trainingsverlauf"],
    "TRAINING LOG": ["DIARIO ALLENAMENTI", "TRAINING LOG", "REGISTRO DE ENTRENAMIENTO", "JOURNAL D'ENTRAÎNEMENT", "TRAININGSPROTOKOLL"],
    "Search workouts": ["Cerca allenamenti", "Search workouts", "Buscar entrenamientos", "Rechercher des séances", "Workouts suchen"],
    "All categories": ["Tutte le categorie", "All categories", "Todas las categorías", "Toutes les catégories", "Alle Kategorien"],
    "Date": ["Data", "Date", "Fecha", "Date", "Datum"],
    "Category": ["Categoria", "Category", "Categoría", "Catégorie", "Kategorie"],
    "Duration": ["Durata", "Duration", "Duración", "Durée", "Dauer"],
    "Edit": ["Modifica", "Edit", "Editar", "Modifier", "Bearbeiten"],
    "Delete": ["Elimina", "Delete", "Eliminar", "Supprimer", "Löschen"],
    "No workouts found": ["Nessun allenamento trovato", "No workouts found", "No se encontraron entrenamientos", "Aucune séance trouvée", "Keine Workouts gefunden"],
    "Add workout": ["Aggiungi allenamento", "Add workout", "Añadir entrenamiento", "Ajouter une séance", "Workout hinzufügen"],
    "TRAIN SMARTER": ["ALLENATI IN MODO INTELLIGENTE", "TRAIN SMARTER", "ENTRENA MEJOR", "ENTRAÎNEZ-VOUS MIEUX", "TRAINIERE CLEVERER"],
    "Recovery estimates are guidance, not medical advice.": ["Le stime di recupero sono indicative e non costituiscono un parere medico.", "Recovery estimates are guidance, not medical advice.", "Las estimaciones son orientativas y no sustituyen el consejo médico.", "Les estimations sont indicatives et ne remplacent pas un avis médical.", "Erholungsschätzungen dienen nur zur Orientierung und sind keine medizinische Beratung."],
    "Muscle map": ["Mappa muscolare", "Muscle map", "Mapa muscular", "Carte musculaire", "Muskelkarte"],
    "Select a muscle group to see the latest training and recovery estimate.": ["Seleziona un gruppo muscolare per vedere l'ultimo allenamento e il recupero stimato.", "Select a muscle group to see the latest training and recovery estimate.", "Selecciona un grupo muscular para ver el último entrenamiento y la recuperación estimada.", "Sélectionnez un groupe musculaire pour voir le dernier entraînement et la récupération estimée.", "Wähle eine Muskelgruppe für das letzte Training und die geschätzte Erholung."],
    "Not trained recently": ["Non allenato di recente", "Not trained recently", "Sin entrenamiento reciente", "Pas entraîné récemment", "Kürzlich nicht trainiert"],
    "Recovering": ["In recupero", "Recovering", "En recuperación", "En récupération", "Erholt sich"],
    "Recovered": ["Recuperato", "Recovered", "Recuperado", "Récupéré", "Erholt"],
    "Fatigue reported": ["Affaticamento segnalato", "Fatigue reported", "Fatiga indicada", "Fatigue signalée", "Müdigkeit gemeldet"],
    "Front": ["Fronte", "Front", "Frontal", "Avant", "Vorderseite"],
    "Back": ["Schiena", "Back", "Espalda", "Dos", "Rücken"],
    "Monday": ["Lunedì", "Monday", "Lunes", "Lundi", "Montag"],
    "Tuesday": ["Martedì", "Tuesday", "Martes", "Mardi", "Dienstag"],
    "Wednesday": ["Mercoledì", "Wednesday", "Miércoles", "Mercredi", "Mittwoch"],
    "Thursday": ["Giovedì", "Thursday", "Jueves", "Jeudi", "Donnerstag"],
    "Friday": ["Venerdì", "Friday", "Viernes", "Vendredi", "Freitag"],
    "Saturday": ["Sabato", "Saturday", "Sábado", "Samedi", "Samstag"],
    "Sunday": ["Domenica", "Sunday", "Domingo", "Dimanche", "Sonntag"],
    "Choose a highlighted muscle group.": ["Seleziona un gruppo muscolare evidenziato.", "Choose a highlighted muscle group.", "Elige un grupo muscular resaltado.", "Choisissez un groupe musculaire en surbrillance.", "Wähle eine hervorgehobene Muskelgruppe."],
    "Recovery status": ["Stato del recupero", "Recovery status", "Estado de recuperación", "État de récupération", "Erholungsstatus"],
    "No workout recovery data yet. Complete and save a workout to see estimates.": ["Non ci sono ancora dati di recupero. Completa e salva un allenamento per visualizzare le stime.", "No workout recovery data yet. Complete and save a workout to see estimates.", "Aún no hay datos. Completa y guarda un entrenamiento para ver estimaciones.", "Aucune donnée de récupération. Terminez et enregistrez une séance pour voir les estimations.", "Noch keine Erholungsdaten. Schließe ein Workout ab und speichere es, um Schätzungen zu sehen."],
    "Fatigue check-in": ["Check-in affaticamento", "Fatigue check-in", "Control de fatiga", "Point fatigue", "Müdigkeits-Check-in"],
    "How do you feel?": ["Come ti senti?", "How do you feel?", "¿Cómo te sientes?", "Comment vous sentez-vous ?", "Wie fühlst du dich?"],
    "Feeling recovered": ["Mi sento recuperato", "Feeling recovered", "Me siento recuperado", "Je me sens récupéré", "Ich fühle mich erholt"],
    "A little fatigued": ["Un po' affaticato", "A little fatigued", "Algo fatigado", "Un peu fatigué", "Etwas müde"],
    "Very fatigued": ["Molto affaticato", "Very fatigued", "Muy fatigado", "Très fatigué", "Sehr müde"],
    "Experiencing discomfort": ["Avverto fastidio", "Experiencing discomfort", "Siento molestias", "Je ressens une gêne", "Ich habe Beschwerden"],
    "Soreness": ["Indolenzimento", "Soreness", "Molestias musculares", "Courbatures", "Muskelkater"],
    "None": ["Nessuno", "None", "Ninguno", "Aucun", "Keine"],
    "Light": ["Lieve", "Light", "Leve", "Léger", "Leicht"],
    "Moderate": ["Moderato", "Moderate", "Moderado", "Modéré", "Mäßig"],
    "High": ["Elevato", "High", "Alto", "Élevé", "Stark"],
    "Affected muscles (optional)": ["Muscoli interessati (facoltativo)", "Affected muscles (optional)", "Músculos afectados (opcional)", "Muscles concernés (facultatif)", "Betroffene Muskeln (optional)"],
    "Save check-in": ["Salva check-in", "Save check-in", "Guardar control", "Enregistrer le point", "Check-in speichern"],
    "Adaptive suggestion": ["Suggerimento adattivo", "Adaptive suggestion", "Sugerencia adaptativa", "Suggestion adaptative", "Adaptive Empfehlung"],
    "No recent training": ["Nessun allenamento recente", "No recent training", "Sin entrenamiento reciente", "Aucun entraînement récent", "Kein kürzliches Training"],
    "Not trained": ["Non allenato", "Not trained", "Sin entrenar", "Non entraîné", "Nicht trainiert"],
    "About": ["Circa", "About", "Aproximadamente", "Environ", "Etwa"],
    "APP & ACCOUNT": ["APP E ACCOUNT", "APP & ACCOUNT", "APP Y CUENTA", "APP ET COMPTE", "APP & KONTO"],
    "Appearance": ["Aspetto", "Appearance", "Apariencia", "Apparence", "Darstellung"],
    "Theme": ["Tema", "Theme", "Tema", "Thème", "Design"],
    "Dark": ["Scuro", "Dark", "Oscuro", "Sombre", "Dunkel"],
    "Light": ["Lieve", "Light", "Leve", "Léger", "Leicht"],
    "Units": ["Unità", "Units", "Unidades", "Unités", "Einheiten"],
    "Metric": ["Metrico", "Metric", "Métrico", "Métrique", "Metrisch"],
    "Imperial": ["Imperiale", "Imperial", "Imperial", "Impérial", "Imperial"],
    "Language": ["Lingua", "Language", "Idioma", "Langue", "Sprache"],
    "Save preferences": ["Salva preferenze", "Save preferences", "Guardar preferencias", "Enregistrer les préférences", "Einstellungen speichern"],
    "Training preferences": ["Preferenze di allenamento", "Training preferences", "Preferencias de entrenamiento", "Préférences d'entraînement", "Trainingseinstellungen"],
    "Update preferences": ["Aggiorna preferenze", "Update preferences", "Actualizar preferencias", "Mettre à jour les préférences", "Einstellungen aktualisieren"],
    "Data": ["Dati", "Data", "Datos", "Données", "Daten"],
    "Export JSON": ["Esporta JSON", "Export JSON", "Exportar JSON", "Exporter JSON", "JSON exportieren"],
    "Export CSV": ["Esporta CSV", "Export CSV", "Exportar CSV", "Exporter CSV", "CSV exportieren"],
    "Import JSON": ["Importa JSON", "Import JSON", "Importar JSON", "Importer JSON", "JSON importieren"],
    "Account": ["Account", "Account", "Cuenta", "Compte", "Konto"],
    "Clear account data": ["Elimina i dati dell'account", "Clear account data", "Borrar datos de la cuenta", "Effacer les données du compte", "Kontodaten löschen"],
    "TRAINING ANALYSIS": ["ANALISI ALLENAMENTO", "TRAINING ANALYSIS", "ANÁLISIS DE ENTRENAMIENTO", "ANALYSE DE L'ENTRAÎNEMENT", "TRAININGSANALYSE"],
    "This week": ["Questa settimana", "This week", "Esta semana", "Cette semaine", "Diese Woche"],
    "This month": ["Questo mese", "This month", "Este mes", "Ce mois-ci", "Dieser Monat"],
    "This year": ["Quest'anno", "This year", "Este año", "Cette année", "Dieses Jahr"],
    "Category activity": ["Attività per categoria", "Category activity", "Actividad por categoría", "Activité par catégorie", "Aktivität nach Kategorie"],
    "Most performed exercises": ["Esercizi più eseguiti", "Most performed exercises", "Ejercicios más realizados", "Exercices les plus pratiqués", "Häufigste Übungen"],
    "No category data yet.": ["Nessun dato per categoria.", "No category data yet.", "Aún no hay datos por categoría.", "Aucune donnée par catégorie.", "Noch keine Kategoriedaten."],
    "No exercise data yet.": ["Nessun dato sugli esercizi.", "No exercise data yet.", "Aún no hay datos de ejercicios.", "Aucune donnée d'exercice.", "Noch keine Übungsdaten."],
    "FITNESS ASSISTANT": ["ASSISTENTE FITNESS", "FITNESS ASSISTANT", "ASISTENTE DE FITNESS", "ASSISTANT FITNESS", "FITNESS-ASSISTENT"],
    "Clear conversation": ["Cancella conversazione", "Clear conversation", "Borrar conversación", "Effacer la conversation", "Unterhaltung löschen"],
    "Ask me about your workout history, consistency, recovery, or a session for today.": ["Chiedimi dello storico, della costanza, del recupero o dell'allenamento di oggi.", "Ask me about your workout history, consistency, recovery, or a session for today.", "Pregúntame sobre tu historial, constancia, recuperación o el entrenamiento de hoy.", "Posez-moi vos questions sur l'historique, la régularité, la récupération ou la séance du jour.", "Frag mich zu deinem Trainingsverlauf, deiner Beständigkeit, Erholung oder dem heutigen Training."],
    "How is my consistency?": ["Com'è la mia costanza?", "How is my consistency?", "¿Cómo va mi constancia?", "Comment est ma régularité ?", "Wie konsequent bin ich?"],
    "Suggest a workout": ["Suggerisci un allenamento", "Suggest a workout", "Sugiere un entrenamiento", "Suggérer une séance", "Workout vorschlagen"],
    "How is my recovery?": ["Come procede il recupero?", "How is my recovery?", "¿Cómo va mi recuperación?", "Comment se passe ma récupération ?", "Wie ist meine Erholung?"],
    "Ask your coach...": ["Chiedi al coach...", "Ask your coach...", "Pregunta al entrenador...", "Posez votre question au coach...", "Frag deinen Coach..."],
    "Send": ["Invia", "Send", "Enviar", "Envoyer", "Senden"],
    "min": ["min", "min", "min", "min", "Min."],
    "exercises": ["esercizi", "exercises", "ejercicios", "exercices", "Übungen"],
    "sets": ["serie", "sets", "series", "séries", "Sätze"],
    "days": ["giorni", "days", "días", "jours", "Tage"],
    "hours remaining": ["ore rimanenti", "hours remaining", "horas restantes", "heures restantes", "Stunden verbleibend"],
    "Last trained": ["Ultimo allenamento", "Last trained", "Último entrenamiento", "Dernier entraînement", "Zuletzt trainiert"],
    "reps": ["ripetizioni", "reps", "repeticiones", "répétitions", "Wiederholungen"],
    "rest": ["recupero", "rest", "descanso", "repos", "Pause"],
    "Gym equipment": ["Attrezzatura da palestra", "Gym equipment", "Equipo de gimnasio", "Équipement de salle", "Fitnessgeräte"],
    "Calisthenics": ["Calisthenics", "Calistenia", "Calistenia", "Calisthénie", "Calisthenics"],
    "Home workouts": ["Allenamento a casa", "Home workouts", "Entrenamiento en casa", "Entraînement à domicile", "Training zu Hause"],
    "Bodyweight training": ["Corpo libero", "Bodyweight training", "Peso corporal", "Poids du corps", "Körpergewichtstraining"]
  };
  const DICTIONARY = new Map(Object.entries(WORDS));
  const KEYS = [...DICTIONARY.keys()].sort((a, b) => b.length - a.length);
  const ORIGINAL_TEXT = new WeakMap();
  const ORIGINAL_ATTRIBUTES = new WeakMap();

  function getLanguage() {
    const saved = localStorage.getItem("fittrack_language");
    return LANGUAGES.includes(saved) ? saved : "it";
  }

  function translateText(value, language = getLanguage()) {
    const text = value.trim();
    if (!text || language === "en") return value;
    const translations = DICTIONARY.get(text);
    if (translations) return value.replace(text, translations[LANGUAGES.indexOf(language)] || text);
    let result = value;
    for (const key of KEYS) {
      if (!result.includes(key)) continue;
      const translated = DICTIONARY.get(key)[LANGUAGES.indexOf(language)];
      if (translated && translated !== key) result = result.split(key).join(translated);
    }
    return result;
  }

  function translateForContext(value, language, parent) {
    const source = value.trim();
    if (source === "Back" && parent?.tagName === "BUTTON") {
      return value.replace(source, ["Indietro", "Back", "Atrás", "Retour", "Zurück"][LANGUAGES.indexOf(language)]);
    }
    if (source === "Light" && parent?.tagName === "OPTION" && parent.parentElement?.id === "theme") {
      return value.replace(source, ["Chiaro", "Light", "Claro", "Clair", "Hell"][LANGUAGES.indexOf(language)]);
    }
    return translateText(value, language);
  }

  function translateNode(node, language) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.closest("script,style,textarea,input")) return;
      const parent = node.parentElement;
      if (!ORIGINAL_TEXT.has(node)) ORIGINAL_TEXT.set(node, node.nodeValue);
      const source = ORIGINAL_TEXT.get(node);
      if (parent?.tagName === "OPTION" && !parent.hasAttribute("value") && source) parent.setAttribute("value", source);
      const translated = translateForContext(source, language, parent);
      if (translated !== node.nodeValue) node.nodeValue = translated;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    let originalAttributes = ORIGINAL_ATTRIBUTES.get(node);
    if (!originalAttributes) {
      originalAttributes = new Map();
      ORIGINAL_ATTRIBUTES.set(node, originalAttributes);
    }
    for (const attribute of ["placeholder", "aria-label", "title"]) {
      if (node.hasAttribute(attribute)) {
        if (!originalAttributes.has(attribute)) originalAttributes.set(attribute, node.getAttribute(attribute));
        const source = originalAttributes.get(attribute);
        const translated = translateText(source, language);
        if (translated !== source) node.setAttribute(attribute, translated);
      }
    }
    for (const child of node.childNodes) translateNode(child, language);
  }

  function apply(language = getLanguage()) {
    if (!LANGUAGES.includes(language)) return;
    document.documentElement.lang = language;
    translateNode(document.head, language);
    translateNode(document.body, language);
    document.querySelectorAll("select[id='language-select'],select[id='settings-language']").forEach(select => {
      select.value = language;
    });
  }

  function setLanguage(language) {
    if (!LANGUAGES.includes(language)) throw new Error("Unsupported language.");
    localStorage.setItem("fittrack_language", language);
    apply(language);
    window.dispatchEvent(new CustomEvent("fittrack:languagechange", { detail: { language } }));
  }

  document.addEventListener("change", event => {
    if (event.target.matches("#language-select,#settings-language")) setLanguage(event.target.value);
  });
  apply();
  const observer = new MutationObserver(records => {
    const language = getLanguage();
    for (const record of records) {
      if (record.type === "characterData") translateNode(record.target, language);
      else record.addedNodes.forEach(node => translateNode(node, language));
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true });

  window.FitTrackI18n = { getLanguage, setLanguage, t: (key, language = getLanguage()) => translateText(key, language), apply };
})();
