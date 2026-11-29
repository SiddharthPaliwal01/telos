# Career Hub

Find government exams and private-sector jobs that fit you, and prepare for them, in one place.

You pick your **tracks** (SSC CGL, IBPS PO, RRB NTPC, Data Analyst, Software Engineer…) and the whole app shapes itself around them: openings you're eligible for, a study plan built from your target date, practice and mock tracking, and one calendar for every deadline.

> **Status:** personal edition, used by its author while it's built. Designed to grow into a public, multi-user app. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Features

|                      |                                                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Onboarding**       | 6 steps: goal → tracks → target dates → about you → routine → review                                                                                 |
| **Opportunities**    | Openings for your tracks with an eligibility check (age with category relaxation, qualification, experience), official sources, and job-board search |
| **My applications**  | Tracker with filters, statuses, deadlines, notes, and delete with undo                                                                               |
| **Calendar**         | Deadlines, exams, interviews and target dates in one timeline                                                                                        |
| **Prepare**          | Syllabus / skill map per track, progress per topic, and an automatic 7-day plan                                                                      |
| **Practice & mocks** | Mock log using each exam's real sections and marking, plus an error log                                                                              |
| **Progress**         | Score trend, weakest sections, repeated mistakes, coverage, application pipeline                                                                     |

Light and dark themes, works on phones, respects "reduce motion".

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components, Server Actions) with React 19 and TypeScript
- [Supabase](https://supabase.com): Postgres, email sign-in, and row-level security so each user only sees their own data
- Plain CSS design system (no CSS framework), split into topic files in `src/styles/`
- Vitest for unit tests, Prettier + ESLint for code style, GitHub Actions for CI

## Getting started

You need **Node.js 20.9+** (24 recommended; see `.nvmrc`) and a free Supabase project.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project (the Mumbai region is closest for India). In its **SQL Editor**, run each file in `supabase/migrations/` in order, then `supabase/seed.sql`.
3. Copy the example settings and fill them in from **Project Settings → API Keys**:
   ```bash
   cp .env.example .env.local
   ```
   Use the **publishable** key only. Never put the secret / service-role key in this file.
4. In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to the redirect URLs.
5. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

Until `.env.local` is filled in, every page shows a setup guide.

## Scripts

| Command                       | What it does                                               |
| ----------------------------- | ---------------------------------------------------------- |
| `npm run dev`                 | Start the development server                               |
| `npm run build` / `npm start` | Production build / serve it                                |
| `npm run lint`                | ESLint                                                     |
| `npm run typecheck`           | TypeScript, without building                               |
| `npm test`                    | Unit tests (Vitest)                                        |
| `npm run format`              | Format every file with Prettier                            |
| `npm run check`               | Everything above: run before committing (CI runs the same) |

## Project structure

```
src/
  app/          Routes. Pages are thin: they load data and arrange components
  features/     One folder per feature: queries.ts (read), actions.ts (write), components/, logic
  components/   ui/ (reusable pieces) and layout/ (sidebar, tab bar, theme toggle)
  lib/          Shared helpers: dates, validation, eligibility, status, auth, Supabase clients
  hooks/        Client hooks
  types/        Data types that mirror the database tables
  styles/       CSS: tokens, base, layout, components, features, motion
  proxy.ts      Session refresh and sign-in redirects for every request
supabase/       SQL migrations (run in order) and starter data
docs/           Architecture and roadmap
```

The design behind it, including the roadmap, is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Contributing

1. Create a branch, make your change, and add or update tests for any logic you touch.
2. Run `npm run check`.
3. Add a line to [CHANGELOG.md](CHANGELOG.md). If you changed the database, add a **new** migration file rather than editing an old one.
