# Career Hub — Platform Architecture (v2)

**Status:** Proposal · **Date:** 21 Nov 2026 · **Replaces:** the single-user local app in `career-hub/`

## 1. Goal

Turn Career Hub from a personal SSC CGL tool into a public web app where **each person picks the path they care about**. That could be bank exams, SSC, railways, defence, state PSCs, or a private-sector role such as Data Analyst. The whole app then shapes itself around that choice:

- **Opportunities:** the job notifications or postings they see
- **Preparation:** syllabus or skills, notes, practice questions, mocks and study plan
- **Support:** deadlines, eligibility checks, reminders and doubt-solving

### Decisions already made

| Decision | Choice                                                                                                                                                                                            | What it means for the design                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scale    | Public launch, 1k–50k users in 6 months                                                                                                                                                           | Real accounts, hosted Postgres, background workers, rate limits                                                                                                           |
| Content  | AI-researched: Claude fetches real sources from the internet (official syllabus, past papers, government data, open textbooks) and builds notes, practice and plans **from them**, with citations | Needs a source library, a research pipeline, citation checks and a "report a problem" loop. Copyrighted material is used for analysis and linking, never republished (§9) |
| Money    | Completely free                                                                                                                                                                                   | **AI cost per user must be close to zero.** Content is generated once per exam and shared with everyone                                                                   |
| Stack    | Next.js + Postgres                                                                                                                                                                                | TypeScript end to end, Supabase for database, login and storage, deployed on Vercel                                                                                       |

### Guiding principles

1. **Track-driven, not hard-coded.** Nothing in the code says "SSC" or "Data Analyst". Exams, roles, syllabi and sources are data, so adding a new track means adding rows, not writing code.
2. **Research, don't invent.** The AI never writes from memory alone. Every note, fact and plan is built from fetched sources and cites them, so users can check where it came from.
3. **Generate once, serve many.** Content is researched per track and topic, stored, and reused by every user on that track. Per-user personalisation (plans, recommendations, weak-topic drills) is computed with ordinary code, not AI calls.
4. **Official first.** Every opportunity and every fact has a source and a trust level. Official sources beat aggregators, and unverified items are labelled.
5. **Free must stay affordable.** Every AI feature that runs per user has a daily quota and a cache.
6. **Mobile-first web.** Most users will be on Android phones, so build an installable PWA before considering native apps.

---

## 2. Core concept: Tracks

A **Track** is the unit of customisation. A user follows one or more tracks, and everything they see is filtered and shaped by them.

```
Category ─┬─ Banking ─┬─ IBPS PO           (kind: exam)
          │           ├─ SBI Clerk         (kind: exam)
          │           └─ RBI Grade B       (kind: exam)
          ├─ SSC ─────┬─ SSC CGL           (kind: exam)
          │           └─ SSC CHSL          (kind: exam)
          ├─ Railways ── RRB NTPC          (kind: exam)
          └─ Private ─┬─ Data Analyst      (kind: role)
                      └─ Software Engineer (kind: role)
```

The same building blocks serve both kinds of track:

| Building block    | Exam track (e.g. IBPS PO)                                               | Role track (e.g. Data Analyst)                                                  |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Topic graph**   | Syllabus: sections → topics → subtopics, with exam weightage            | Skill tree: SQL → joins, window functions…; Excel; statistics; interview topics |
| **Pattern**       | Exam stages, sections, marks, timing, negative marking                  | Hiring stages: aptitude test, technical round, case study, HR                   |
| **Content units** | Notes, MCQs with explanations, sectional and full mocks, PYQ-style sets | Concept notes, practice problems, interview Q&A, aptitude tests, mini-projects  |
| **Opportunities** | Official notifications (dates, vacancies, fee, age, qualification)      | Job postings (company, location, experience, skills, salary)                    |
| **Eligibility**   | Age on cut-off date with category relaxation, qualification, attempts   | Experience range, required skills, location                                     |
| **Sources**       | Official sites (ibps.in, ssc.gov.in…), Employment News                  | Job APIs and company career pages (see §5)                                      |
| **Extras**        | Current affairs digest, previous cut-offs                               | Resume tailoring, skill-gap report                                              |

Because both kinds share one structure, the onboarding, study planner, practice engine, tracker and calendar are each **built once** and work for every track.

---

## 3. System overview

```mermaid
flowchart LR
  subgraph Users
    U[Web / PWA on phone & laptop]
  end

  subgraph App["Next.js app (Vercel)"]
    UI[Pages & components]
    API[Route handlers / server actions]
    SEO[Public exam & job pages - cached]
  end

  subgraph Data["Supabase"]
    DB[(Postgres)]
    AUTH[Auth: email OTP, Google]
    ST[Storage: PDFs, images]
  end

  subgraph Workers["Background jobs (Inngest or Trigger.dev)"]
    ING[Opportunity ingestion]
    GEN[Content generation]
    QA[Content verification]
    CA[Current-affairs digest]
    NOTIF[Alerts & digests]
  end

  CLAUDE[Claude API<br/>Batch · Structured outputs · Web search]
  SRC[Official sites · Job APIs · ATS boards]
  MAIL[Email / Web push]

  U --> UI --> API --> DB
  API --> AUTH
  SEO --> DB
  ING --> SRC
  ING --> CLAUDE
  GEN --> CLAUDE
  QA --> CLAUDE
  CA --> CLAUDE
  ING & GEN & QA & CA --> DB
  NOTIF --> DB
  NOTIF --> MAIL
  API -- "doubt chat (quota)" --> CLAUDE
```

### Main parts

| Part                      | Responsibility                                                                                                                                            | Technology                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Web app**               | Onboarding, dashboard, tracker, practice, planner, profile                                                                                                | Next.js (App Router), TypeScript, React Server Components, the current lo-fi design system ported to CSS modules or Tailwind tokens |
| **Public pages**          | One page per exam, notification and role, readable without logging in. This is the main source of free search traffic                                     | Next.js static generation with revalidation                                                                                         |
| **Database**              | All tracks, content, opportunities, users and progress                                                                                                    | Supabase Postgres with row-level security                                                                                           |
| **Auth**                  | Email one-time code and Google sign-in; phone OTP later                                                                                                   | Supabase Auth                                                                                                                       |
| **Workers**               | Scheduled and queued jobs: crawling, AI generation, verification, alerts                                                                                  | Inngest or Trigger.dev (managed queues and cron, made for Vercel)                                                                   |
| **AI**                    | Source discovery (web search), reading and tagging sources, past-paper analysis, cited writing and checking, extraction from notifications, doubt answers | Claude API via `@anthropic-ai/sdk`: Batch API, citations, structured outputs, web search                                            |
| **Rate limiting & cache** | Per-user AI quotas, hot-path caching                                                                                                                      | Upstash Redis                                                                                                                       |
| **Notifications**         | Deadline reminders, new matching openings, weekly digest                                                                                                  | Resend (email) + Web Push; WhatsApp later                                                                                           |
| **Observability**         | Errors, product analytics, AI spend                                                                                                                       | Sentry, PostHog, the Anthropic usage dashboard                                                                                      |

---

## 4. Data model

The main tables. All `id`s are UUIDs and every table has `created_at` and `updated_at`.

### Catalogue (shared by everyone, managed by admins and workers)

| Table              | Key columns                                                                                                                                                                                                                                                                                  | Notes                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `categories`       | `slug`, `name`, `kind` (`government` / `private`)                                                                                                                                                                                                                                            | Banking, SSC, Railways, Private-Tech…                                                                 |
| `tracks`           | `slug`, `category_id`, `kind` (`exam` / `role`), `name`, `languages[]`, `status`                                                                                                                                                                                                             | IBPS PO, Data Analyst                                                                                 |
| `track_patterns`   | `track_id`, `stages` (JSON: sections, questions, marks, minutes, negative marking)                                                                                                                                                                                                           | Versioned; a notification can change the pattern                                                      |
| `topics`           | `track_id`, `parent_id`, `name`, `weight`, `order`, `kind` (`syllabus` / `skill`)                                                                                                                                                                                                            | The topic graph. `weight` drives planning                                                             |
| `content_units`    | `topic_id`, `type` (`note` / `mcq` / `problem` / `interview_qa`), `body` (JSON), `citations` (passage ids + quoted spans), `language`, `difficulty`, `status`, `version`, `generated_by` (model, prompt version), `quality_score`                                                            | Every piece of learning content, always linked to its sources                                         |
| `source_documents` | `source_id`, `url`, `title`, `type` (`syllabus` / `past_paper` / `answer_key` / `textbook` / `press_release` / `reference` / `posting`), `licence` (`govt_open` / `cc_by_sa` / `copyrighted_reference` / …), `published_on`, `fetched_at`, `hash`, `text`                                    | The research library. Copyrighted items are kept for analysis only and never shown in full            |
| `passages`         | `document_id`, `order`, `text`, `search_vector`                                                                                                                                                                                                                                              | Chunks of each document, searchable with Postgres full-text search                                    |
| `passage_topics`   | `passage_id`, `topic_id`, `relevance`                                                                                                                                                                                                                                                        | Tags from Claude that link passages to topics                                                         |
| `topic_stats`      | `topic_id`, `year`, `stage`, `question_count`, `avg_difficulty`, `source_document_ids[]`                                                                                                                                                                                                     | Past-paper analysis that gives real weightage and trends. For role tracks: skill demand from postings |
| `mock_tests`       | `track_id`, `stage`, `sections` (JSON of `content_unit` ids), `duration`                                                                                                                                                                                                                     | Assembled from verified MCQs                                                                          |
| `sources`          | `track_id`, `url`, `type` (`official` / `aggregator` / `job_api` / `ats_board`), `crawl_frequency`, `last_hash`                                                                                                                                                                              | What the ingestion worker watches                                                                     |
| `opportunities`    | `kind` (`notification` / `job`), `title`, `org`, `track_ids[]`, `dates` (JSON: apply-by, exam, admit card…), `eligibility` (JSON rules), `location`, `salary`, `vacancies`, `fee`, `source_id`, `source_url`, `trust` (`official` / `verified` / `unverified`), `status` (`open` / `closed`) | One row per notification or posting, deduplicated                                                     |

### Per user (protected by row-level security: users can only read their own rows)

| Table                | Key columns                                                                                                                                                  | Notes                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `profiles`           | `user_id`, `name`, `dob`, `category`, `pwbd`, `state`, `qualification`, `degree`, `experience_years`, `skills[]`, `locations[]`, `language`, `daily_minutes` | Collected step by step during onboarding        |
| `user_tracks`        | `user_id`, `track_id`, `target_date`, `priority`                                                                                                             | The user's chosen paths                         |
| `applications`       | `user_id`, `opportunity_id` (or free-text for manual adds), `status`, `applied_on`, `notes`, `events` (JSON)                                                 | Today's "My applications", now per user         |
| `attempts`           | `user_id`, `content_unit_id`, `correct`, `time_ms`, `answered_at`                                                                                            | Every practice answer                           |
| `topic_mastery`      | `user_id`, `topic_id`, `score` (0–1), `next_review_at`                                                                                                       | Updated from attempts; powers spaced repetition |
| `plan_days`          | `user_id`, `date`, `items` (JSON: topic, content type, minutes), `done`                                                                                      | Generated by the planner (§6), not by AI        |
| `mock_results`       | `user_id`, `mock_test_id` (or external), `section_scores`, `percentile`                                                                                      | External mocks can still be logged by hand      |
| `error_log`          | `user_id`, `content_unit_id`, `reason`, `rule_to_remember`, `resolved`                                                                                       | Today's error log                               |
| `content_reports`    | `user_id`, `content_unit_id`, `reason`, `status`                                                                                                             | "This answer is wrong" → feeds the quality loop |
| `ai_usage`           | `user_id`, `date`, `feature`, `requests`, `input_tokens`, `output_tokens`                                                                                    | Enforces quotas and tracks cost                 |
| `notification_prefs` | `user_id`, `channels`, `quiet_hours`, `digest_day`                                                                                                           |                                                 |

---

## 5. Opportunity ingestion (finding jobs)

```mermaid
flowchart LR
  S[sources table] --> C[Crawler<br/>plain HTTP, no AI]
  C -->|page unchanged| X[stop]
  C -->|new or changed| E[Claude extraction<br/>structured output → Opportunity JSON]
  E --> D[Dedupe & merge<br/>same exam from several sources]
  D --> T[Map to tracks]
  T --> DB[(opportunities)]
  DB --> M[Match against each user's tracks & eligibility]
  M --> N[Alerts & inbox]
```

**Government notifications**

- Crawl each official "latest notices" page and RSS feed on a schedule: SSC, UPSC, IBPS, SBI, RBI, the railway boards, defence, state commissions and Employment News. That's roughly 150–250 URLs, checked 2–4 times a day.
- Store a hash of each page. **Only changed pages go to Claude**, which reads the page or PDF notification and returns structured JSON: dates, vacancies, fee, age limits and cut-off date, qualification, and relaxation rules. Most days only 10–40 pages change, so AI cost stays small.
- Items found only on aggregator sites are stored as `unverified` until an official source confirms them.

**Private-sector jobs.** Use sources whose terms allow it:

- **Job-search APIs with India coverage** (for example Adzuna or Jooble) for broad role-based search.
- **Public applicant-tracking-system boards** (Greenhouse, Lever, Ashby and similar): many companies publish open roles as JSON. Keep a curated list of India-hiring companies per role track.
- **Do not scrape LinkedIn, Naukri or Indeed.** Their terms forbid it, and it breaks often. Keep today's "search on Naukri / LinkedIn" deep links for users, as the current app does.
- Claude normalises each posting into the same `opportunities` shape: role, experience range, skills, location and salary. It also tags it to role tracks.

**Matching.** After ingestion, a job compares each new opportunity with users who follow its tracks. It runs the eligibility rules from §2 in code, then adds the item to each eligible user's inbox and queues an alert.

---

## 6. Personalised preparation

### Content pipeline: research first, then write

The AI works like a careful researcher. It finds and reads real sources, analyses them, and only then writes notes, questions and plans, citing where each fact came from.

The starting point for every track is its **topic graph**. Claude builds it from the official syllabus or notification PDF, and an admin approves it once. That's the only manual step, and it takes a few minutes per track.

```mermaid
flowchart LR
  subgraph Find["1 · Find"]
    R[Source registry per track] --> F[Crawler + Claude web search<br/>discovers new sources]
  end
  subgraph Read["2 · Read & store"]
    F --> L[Licence check]
    L --> D[(source_documents<br/>text, URL, licence, date)]
    D --> C[Split into passages<br/>tag each to topics]
  end
  subgraph Analyse["3 · Analyse"]
    C --> A1[Past-paper analysis<br/>topic frequency, difficulty, trends]
    C --> A2[Cut-off & pattern history]
  end
  subgraph Write["4 · Write with citations"]
    A1 & A2 --> W[Notes, questions, study-plan weights<br/>grounded in tagged passages]
  end
  subgraph Check["5 · Check"]
    W --> V[Every claim matched to a cited passage<br/>every question solved independently]
  end
  V -->|passes| PUB[Publish]
  V -->|fails| W
  PUB --> U[Users] -->|report a problem| W
```

**1 · Find sources.** Each track has a list of trusted sources, kept as data in `sources`. A weekly job uses Claude's web search tool to suggest new ones, which an admin approves:

| Kind of source                  | Government tracks                                                                                          | Private-role tracks                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Official pattern & syllabus** | Notification PDFs from SSC, IBPS, RRB, UPSC and state commissions                                          | Company careers pages and hiring guides                                 |
| **Past papers & answer keys**   | Officially published question papers and keys                                                              | Public interview-experience posts (analysed for topics, not copied)     |
| **Facts & concepts**            | NCERT textbooks; PIB press releases; RBI, Budget and Economic Survey documents; India Year Book; Wikipedia | Official documentation (Python, SQL, Excel), open textbooks, Wikipedia  |
| **Trends**                      | Official cut-off lists and results                                                                         | Skills that appear most often in the job postings already ingested (§5) |
| **Current affairs**             | PIB, ministry and RBI releases, plus web search for each day's news                                        | Industry and company news                                               |

**2 · Read and store.** The worker downloads each source (HTML or PDF), extracts the text and saves it in `source_documents` with its URL, fetch date, content hash and licence type. Claude splits it into passages and **tags each passage to topics** in the track's topic graph. Finding everything about "Profit & Loss" or "SQL joins" then becomes a simple database lookup. There's no need for a separate search engine at the start; Postgres full-text search covers the rest. Vector search (pgvector) can be added later if needed.

**3 · Analyse.**

- **Past papers:** Claude reads them and classifies every question by topic and difficulty. Counting across years gives **real topic weightage**: how many questions each topic gets on average, and which topics are rising or falling. This feeds the study planner directly.
- **History:** cut-off history and pattern changes give targets ("aim for X marks in Quant").
- **Private roles:** the same counting on job postings gives the skills most in demand for each role.

**4 · Write, grounded and cited.** For each topic, Claude gets the tagged passages and writes:

- **Notes** in its own words, with citations back to the passages. This uses the Claude API's citations feature, so each sentence links to the source text.
- **Practice questions** that follow the style, difficulty and topic mix of the real past papers, written fresh with the answer explained from the cited facts. Past-paper questions themselves are **not copied into the app**. Users see "This topic had 3 questions in 2025 Tier 1" with a link to the official paper.
- **Topic weightage and plan hints** for the planner: high-yield subtopics, a suggested order, and typical time needed.

Bulk writing runs through the **Message Batches API** (50% cheaper). Output is schema-validated JSON (structured outputs). Hindi is generated alongside English where the track needs it.

**5 · Check.**

- Every factual claim in a note must match a cited passage. Anything unsupported is removed or rewritten.
- Every question is solved by a separate request that doesn't see the answer key, and disagreements are regenerated.
- Near-duplicates are dropped. Each unit gets a `quality_score`.

**6 · Keep it fresh.** Sources are re-crawled on a schedule. When a syllabus, pattern or fact source changes (detected by its hash), only the topics linked to it are rewritten. "Report a problem" lowers a unit's score and queues it for re-research. Versions are kept, so attempts stay linked to the exact question a user saw.

**7 · Current affairs** (government tracks). A daily job collects PIB and ministry releases and uses web search for wider news. It then writes a cited digest and 10–20 practice questions per category, shared by everyone on those tracks.

### Per-user layer (plain code, no AI cost)

- **Onboarding (2 minutes):** choose a category and track(s), then target exam date, daily study time, language, and the eligibility basics for that track kind.
- **Planner.** Fill each day's available minutes from the topic graph:
  - **Priority:** real topic weightage from past papers (`topic_stats`) × weakness (1 − mastery) × closeness to the exam date
  - **Spacing:** spaced repetition for revisiting topics (`topic_mastery.next_review_at`)
  - **Mocks:** density increases as the exam approaches, the same phases as today's plan
  - **Updates:** the plan is recomputed nightly and whenever the user falls behind
- **Practice engine.** Topic drills, weak-area drills, timed sectional tests, and full mocks with the track's real marking scheme and sectional timers.
- **Analytics.** Section and topic accuracy, speed, score trend, predicted readiness against past cut-offs, and an auto-built error log.

### Per-user AI (the only variable cost, so it has quotas)

| Feature                                              | How it stays cheap                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Doubt chat** ("explain this question differently") | Daily quota per user. The question's stored explanation and the topic notes go in a cached prompt prefix. Identical questions are answered from a cache |
| **Resume tailoring** (role tracks)                   | A few per week per user                                                                                                                                 |
| **Mock analysis summary**                            | Generated once per mock attempt from the stored numbers, in a short output                                                                              |

---

## 7. AI usage and cost (free plan)

Default model for all Claude calls: **Claude Opus 5.5** (`claude-opus-5-5`, $4 input / $20 output per million tokens). Cheaper options are **Claude Sonnet 5.5** ($2 / $10) and **Claude Haiku 5.5** ($0.10 / $0.50). Which model each job uses is your call (§11). Rough estimates, assuming 40 tracks × ~150 topics at launch:

| Workload                                                                                                                 | When               | Opus 5.5                | Sonnet 5.5        | Haiku 5.5                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------ | ----------------------- | ----------------- | --------------------------------------------------------- |
| Source crawling (official sites, PDFs, textbooks)                                                                        | Ongoing            | $0: own crawler, no AI  | $0                | $0                                                        |
| Source discovery via web search (weekly, per category)                                                                   | Weekly             | ~$15 / mo + search fees | ~$8 / mo + fees   | —                                                         |
| Initial research library: tag passages, analyse past papers, write cited notes + ~150k questions, check claims & answers | Once, Batch API    | ~$1,000                 | ~$500             | ~$30                                                      |
| Monthly refresh (10% new questions, regenerating reported items)                                                         | Monthly, Batch API | ~$75                    | ~$40              | ~$2                                                       |
| Notification extraction (only changed pages)                                                                             | Daily              | ~$55 / mo               | ~$28 / mo         | ~$2 / mo                                                  |
| Current-affairs digests with web search                                                                                  | Daily              | ~$90 / mo + search fees | ~$45 / mo + fees  | — (needs a model that supports the newer web search tool) |
| **Doubt chat**: 10k daily users × 3 questions                                                                            | Per user           | **~$20,000 / mo**       | **~$10,000 / mo** | **~$550 / mo**                                            |

These estimates exclude thinking tokens and assume prompt caching on shared context. Real numbers should be measured on a pilot before launch.

Researching from sources costs about a third more than writing from memory, because Claude reads the source passages as input. In return, content is accurate, cited and follows real exam trends.

**The takeaway:** the shared content library is cheap on any model. **Per-user doubt chat is the only cost that can sink a free app**, so it needs a decision: a cheaper model, a strict daily quota, or both. Infrastructure (Vercel, Supabase, Redis, email) at this scale is roughly $50–150 a month.

Cost controls built into the design:

- Batch API for everything that isn't interactive (50% off)
- Prompt caching for stable system prompts and topic context
- Structured outputs, so nothing is re-run because of malformed JSON
- AI runs only for changed pages and new topics, never per user for shared content
- A per-user daily quota in Redis, and a global monthly budget alarm that switches doubt chat off if spending spikes

---

## 8. Web app structure

```
app/
  (marketing)/            landing, about, public exam pages  /exams/ibps-po
                          public notification pages          /jobs/ssc-steno-2026
  (auth)/                 sign in, onboarding wizard
  (app)/
    dashboard/            today's plan, deadlines, new matches, readiness
    opportunities/        feed filtered by my tracks + eligibility
    applications/         my tracker (today's "My applications")
    calendar/
    prepare/[track]/      topic map, notes, drills
    practice/             drills, sectional tests, mocks, results
    progress/             analytics, error log
    profile/              eligibility details, tracks, notifications
  admin/                  tracks, sources, content review queue, AI spend
  api/                    webhooks, cron entry points for workers
lib/
  tracks/                 eligibility rules, pattern scoring
  planner/                scheduling and spaced repetition
  ai/                     Claude client, prompts, schemas, quotas
  ingest/                 crawlers, parsers, dedupe
workers/                  Inngest/Trigger.dev functions
```

**Reused from today's app:** the lo-fi design tokens, components (cards, timeline, rings, command palette, toasts with undo), eligibility logic, markdown rendering and planner ideas. The plain-JS modules become typed React components.

---

## 9. Security, privacy and trust

- **India's data protection law (DPDP Act 2023):** collect only what eligibility needs; record clear consent at sign-up; let users export and delete their data; host data in an Indian or nearby region where possible.
- **Row-level security** on every per-user table. Admin tools sit behind a separate role.
- **Never store passwords to government portals** and never auto-apply. The app links to the official site and the user applies there.
- **AI content labelling:** notes and questions say they were written by AI from cited sources, show those sources, and have a "report a problem" button. Notifications show their source and trust level. Eligibility results say "check the official notice".
- **Copyright: learn from sources, don't republish them.**
  - **Free to reuse with attribution:** Indian government open data (GODL-India), PIB releases, and Creative Commons material such as Wikipedia (CC BY-SA). These can be quoted and adapted with credit.
  - **Copyrighted material** (coaching-site notes and questions, paid mock tests, books, news articles): read only for analysis, such as topic counts and trends. Never shown or copied. Notes and questions are always written fresh.
  - **Past papers and answer keys:** analysed for topics and difficulty, and **linked** to the official copy rather than re-hosted in full. Get a legal opinion before hosting full papers.
  - Every source records its licence in `source_documents.licence`. The writer is only given quotable text from sources that allow it.
  - A takedown contact and process are published from day one.
- **Abuse limits:** rate limiting on sign-up, OTP, doubt chat and report endpoints.
- **Crawling etiquette:** respect robots.txt and terms, keep request rates low, cache aggressively, and use APIs where they exist.

---

## 10. Delivery plan

**Current stage: personal edition (decided 21 Nov 2026).** The app is built on the final stack (Next.js + Supabase) but used by one person at first. The owner signs in and goes through the same onboarding as any future user. Nothing is hard-coded to their exams. Public sign-ups, quotas and alerts at scale come later. AI research is added once a Claude API key is available, and everything else is built first. Expect the plan to change along the way.

| Phase                                                    | Scope                                                                                                                                                                                                   | Outcome                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **0 · Foundations** (2–3 weeks)                          | Next.js + Supabase project, auth, design system port, catalogue tables, admin screens for tracks and sources                                                                                            | Can sign in and pick tracks                                |
| **1 · Opportunities** (3–4 weeks)                        | Government crawler + extraction for ~6 launch tracks, private jobs from one job API plus ATS boards for 2 roles, eligibility matching, feed, tracker, calendar, email alerts, public notification pages | Useful on its own: "never miss a relevant job"             |
| **2 · Research library** (4–5 weeks, in parallel with 1) | Source registry and crawler, passage tagging, past-paper analysis, cited notes and questions with checks for launch tracks, notes and practice UI with source links, report loop                        | Every launch track has prep content backed by real sources |
| **3 · Personal prep** (3 weeks)                          | Planner, mastery, mocks with real patterns, analytics, error log                                                                                                                                        | Full study companion                                       |
| **4 · Scale** (ongoing)                                  | More tracks and categories, Hindi, doubt chat with quotas, current affairs, PWA push, WhatsApp alerts                                                                                                   | Broad coverage                                             |

Suggested launch tracks: **SSC CGL, SSC CHSL, IBPS PO, SBI Clerk, RRB NTPC** (government) and **Data Analyst, Software Engineer** (private). Your own SSC CGL material becomes the reference track for testing the pipeline.

---

## 11. Open decisions

1. **Model per workload.** Opus 5.5 everywhere is the quality default. Using Sonnet 5.5 or Haiku 5.5 for bulk generation or doubt chat cuts cost a lot (§7), at some risk to quality. Recommended: decide after a small pilot that compares the models on 200 generated questions per track.
2. **Doubt chat quota.** How many free AI questions per user per day? Or launch without doubt chat at first?
3. **Languages at launch.** English only, or English + Hindi from day one? Hindi roughly doubles generation cost but greatly widens the audience for government exams.
4. **Launch tracks.** Confirm or change the 7 suggested above.
5. **Who approves topic graphs and new sources?** It's a few minutes per track or source, but someone needs to own it.
6. **Team and timeline.** Is this a solo build or will others contribute? That changes how much to build versus buy.
