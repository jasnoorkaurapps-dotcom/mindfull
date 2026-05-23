# AI Wellness Meter (Wellness-Only)

This repository contains a focused wellness tool extracted from the larger UniAssist project.

## What Is Included

- `app/wellness/page.tsx`: Wellness UI and guidance workflow.
- `app/api/wellness/route.ts`: AI guidance endpoint with fallback guidance.
- Local persistence for user inputs and generated guidance via browser `localStorage`.

## What Is Removed

- Non-wellness modules and routes.
- Supabase auth/session dependencies in active wellness flow.
- Multi-module dashboards and unrelated services.

## Local Data Behavior

All user-entered wellness form data and generated guidance are stored in browser local storage:

- Key: `wellness-meter-local-state-v1`

No database writes are performed by the wellness module.

## Environment Variables

Create a `.env.local` file if you want AI responses from OpenAI:

```env
OPENAI_API_KEY=sk-...
```

If `OPENAI_API_KEY` is not set, the API returns a structured local fallback guidance response.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3009`.

## Build

```bash
npm run build
```

## Notes

- The app is intentionally minimal to reduce module confusion.
- The primary route redirects to `/wellness`.
