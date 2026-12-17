# FITTRACK

FITTRACK is a full-stack fitness tracking application with secure SQLite-backed accounts, workouts, recovery check-ins, exercise management, statistics, calendar streaks, an adaptive coach, and an optional OpenAI integration.

## Requirements

- Node.js 20 or newer
- npm

## Install and run on Windows

The project includes `AVVIA_FITTRACK.bat` for a simple start. Double-click it from File Explorer. It checks Node.js, installs project dependencies if needed, creates `.env` from `.env.example` when missing, and starts the server.

You can also use PowerShell from the project folder:

```powershell
npm.cmd install
Copy-Item .env.example .env
npm.cmd start
```

Open `http://localhost:3000`. Keep the terminal window open while using the site. Press `Ctrl+C` to stop the server.

`node_modules` is intentionally not included in the shared ZIP: it is recreated on the target computer with `npm.cmd install`. The local SQLite database is also created automatically on first start.

Set `JWT_SECRET` in `.env` to a long random value. For the real AI conversation, set `OPENAI_API_KEY`. `OPENAI_MODEL` defaults to `gpt-4o-mini`. Without an API key, the AI page provides an explicitly labeled rule-based fallback and remains usable.

## Database

The SQLite database is created automatically at `database/fittrack.db`. The schema is in `database/schema.sql`.

## Features

- Account registration and login with bcrypt password hashing and JWT sessions
- Personalized onboarding
- Guided plan-based workout sessions with set logging, rest timing, pause/resume, and session recovery
- Local SVG exercise demonstrations with playback controls and reduced-motion support
- Workouts, exercise history, editing/deletion, and custom exercises
- Seven-day training plans personalized by goals, schedule, equipment, movement preferences, and recovery check-ins
- Monthly calendar and strict current/longest streak calculations
- Workout and exercise statistics
- Muscle recovery estimates and fatigue check-ins
- Adaptive coaching with explicit accept/reject decisions
- AI coach responses based on saved workouts, plans, recovery check-ins, and exercise instructions; without an API key, an explicitly labeled local fallback is used
- Italian, English, Spanish, French, and German language preferences
- Optional live workout countdown and stopwatch utilities
- Dark/light themes, unit preferences, and account data export/import

## API

Private routes use `Authorization: Bearer <token>`.

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/user/onboarding`
- `PUT /api/user/settings`
- `GET /api/user/export` and `POST /api/user/import`
- CRUD under `/api/workouts`
- CRUD under `/api/exercises`
- `GET /api/recovery` and `POST /api/recovery/check-in`
- `GET|POST|DELETE /api/ai/history` and `POST /api/ai/chat`
- `GET|POST /api/plans` and `/api/plans/generate`

## Limitations

Password reset is intentionally a generic acknowledgement until an email provider is configured. OpenAI usage is billable if API usage exceeds a provider plan or quota. Recovery estimates are approximate and not medical advice.
Some static or catalog-generated content may remain in English; language preferences and the primary interface are available in the five listed languages.

Run the automated checks with `npm.cmd test`.


## Release notes

- Refined the global interface with clearer focus states, responsive spacing, and subtle hover feedback.
- Updated exercise-demo visuals with thicker illustrated body forms and red muscle-highlight overlays while preserving the existing exercise-specific motion paths and playback controls.
- Confirmed all 33 built-in exercises render a demo in Italian, English, Spanish, French, and German.
- The current exercise illustrations are lightweight vector demonstrations, not photorealistic 3D anatomy assets.
