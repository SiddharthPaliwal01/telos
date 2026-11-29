# Changelog

User-visible changes to the Career Hub web app. Newest first.
Template for a new entry:

```
## YYYY-MM-DD
### Added
### Changed
### Fixed
### Database (migrations to run)
```

## 2026-11-29 · MCP server and consent page (slices 2–3)

### Added

- **MCP endpoint** at `/api/mcp` with four read-only tools for Claude: `get_my_tracks`, `get_topics`, `get_weak_spots`, `get_topic_content`. Every request needs a sign-in token and runs as that user, so row-level security applies.
- `/.well-known/oauth-protected-resource` tells Claude to sign in through the project's Supabase Auth.
- **"Allow Claude?" page** (`/oauth/consent`) to approve or deny an app's request to use your account.

### Fixed

- Signing in from a link now returns to the full address, including its `?…` part.
- The "return to this page after sign-in" check now also refuses `/\…` addresses, which browsers treat as another website.

## 2026-11-29 · Topic pages (MCP plan, slice 1)

### Added

- **Topic pages** (`/prepare/topic/<id>`): click any topic on Prepare to see its notes and practice questions. Notes render from markdown with a numbered list of sources; questions have a practice mode that shows the right answer, the explanation and the source.
- Each note and question starts as **Draft** and can be marked **Reviewed** once you've checked it, or deleted (with Undo).
- Topics on Prepare show how many notes and questions they have.
- `docs/MCP.md`: the plan for connecting your own Claude.

### Fixed

- The sidebar, tab bar and top-bar title no longer block the build on pages with an id in the address.

### Database (migrations to run)

- `20261129000000_content_units.sql`: the table for notes and questions.

## 2026-11-29

### Changed

- **Codebase reorganised for readability and GitHub:** feature folders (`src/features/*` with `queries.ts`, `actions.ts`, `components/`), one component per file, shared UI in `src/components/ui`, a single validation module and auth helpers, no duplicated helpers, inline styles replaced with CSS classes, and the stylesheet split into six topic files with unused rules removed.
- README rewritten; architecture doc added in `docs/`.
- React 19.3.1, Node 24 types.

### Added

- Prettier, EditorConfig, `.nvmrc`, VS Code settings, GitHub Actions CI, and `npm run check`.
- 30 unit tests (Vitest) for dates, validation, eligibility, the study planner, the calendar and progress stats.

### Fixed

- Prepare no longer crashes if migration 2 hasn't run yet; it shows the page without progress.

## 2026-11-21

### Added

- Sign-in with an email link or code, limited to the emails in `ALLOWED_EMAILS`.
- 6-step onboarding: goal → tracks → target dates → about you → routine → review.
- Dashboard: countdown, a card per track (pattern, topics mapped, your age on the exam date), build progress.
- Profile & tracks page.
- **Opportunities:** openings for your tracks with eligibility checks, a Track button, official sources, and job-board search for role tracks.
- **My applications:** tracker with filters, add/edit, status changes, delete with Undo, and import from the old Career Hub.
- **Calendar:** deadlines, exams, interviews, target dates and untracked openings in one timeline.
- **Prepare:** syllabus map with To do / Learning / Done, coverage ring, and a 7-day plan.
- **Practice & mocks:** mock log using each exam's real sections, and an error log.
- **Progress:** score trend, weakest sections, repeated mistakes, coverage per track, application pipeline.

### Fixed

- 9 "Date.now() while prerendering" dev errors on signed-in pages.
- Oversized icon on buttons; the setup page overflowing on phones.

### Database (migrations to run)

- `20261121000000_init.sql`, then `seed.sql`
- `20261121010000_progress_and_openings.sql`
