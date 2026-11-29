# Plan: connect your own Claude (MCP)

Status: **planned**, not built yet.

## Goal

Let a user connect **their own Claude** (Claude Code, Claude Desktop or claude.ai) to the app. Their Claude
researches real sources on the web and writes cited notes and practice questions. The app stores them and
shows them on the Prepare page. The AI runs on the user's Claude plan, so the app has no AI bill.

**Done looks like:** in Claude you say _"Research Profit & Loss for my SSC CGL track, save notes and 15
questions"_. A minute later the topic on the Prepare page has the notes, with links to each source, and the
questions can be practised.

## How it fits together

```mermaid
sequenceDiagram
  participant U as You (in Claude)
  participant C as Claude
  participant M as App: /api/mcp
  participant S as Supabase (Auth + Postgres)
  C->>M: first call, no token
  M-->>C: 401 + "sign in at Supabase"
  C->>S: OAuth sign-in (opens browser)
  S->>U: app's /oauth/consent page: "Allow Claude?"
  U->>S: Approve
  S-->>C: access token (a normal user token)
  C->>M: get_topics (token)
  M->>S: query as that user (RLS applies)
  C->>C: web search + write with citations
  C->>M: save_note / save_questions (token)
  M->>S: insert rows owned by that user
```

## Decisions

| #   | Question                     | Choice                                                                                                                                         | Why                                                                                                                                                                  |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Where the MCP server lives   | A route in this Next.js app, `src/app/api/mcp/route.ts`, built with [`mcp-handler`](https://github.com/vercel/mcp-handler) v2                  | Same codebase, reuses our queries, types and validation. v2 is stateless, so no Redis.                                                                               |
| 2   | How Claude signs in          | **Supabase OAuth 2.1 server** (beta, free during beta), with dynamic client registration on                                                    | The token Claude gets is a normal Supabase user token, so the existing "own rows" RLS policies work unchanged. No secret key on our server. claude.ai expects OAuth. |
| 3   | Where content is stored      | New table `content_units` (already sketched in ARCHITECTURE §4), owned by the user for now                                                     | One table for notes and questions. Later, shared catalogue content can use the same table with no owner.                                                             |
| 4   | What Claude may do           | Read the user's tracks, topics, progress and mistakes. Write notes and questions. **No deletes, no edits to other data.**                      | Small blast radius. A wrong note is a draft you can delete in the app.                                                                                               |
| 5   | Quality and copyright guards | Every note needs at least one source (URL + short quote). Quotes are capped in length. Content is saved as `draft` until you mark it reviewed. | "Research, don't invent" (ARCHITECTURE principle 2). Short quotes for checking, never copied papers.                                                                 |

## The tools (version 1)

Every tool gets MCP annotations (`readOnlyHint` or `destructiveHint`), which claude.ai's directory requires.

| Tool                | Kind  | Input                                                                                      | Returns                                                            |
| ------------------- | ----- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `get_my_tracks`     | read  | none                                                                                       | Your tracks, target dates, daily minutes                           |
| `get_topics`        | read  | `track` (slug)                                                                             | Topic tree, your status per topic, and whether notes already exist |
| `get_weak_spots`    | read  | `track` (optional)                                                                         | Topics marked weak, plus unfixed mistakes from the error log       |
| `get_topic_content` | read  | `topic_id`                                                                                 | Notes and questions already saved, so Claude doesn't repeat them   |
| `save_note`         | write | `topic_id`, `title`, `markdown`, `sources[]` (`url`, `title`, `quote`)                     | The saved note's id and a link to it in the app                    |
| `save_questions`    | write | `topic_id`, `questions[]` (`question`, 4 `options`, `answer`, `explanation`, `source_url`) | How many were saved (max 25 per call)                              |

The instructions on _how_ to research (which sources to trust, cite everything, never copy past papers) go
in the plugin's skill (slice 6), not in the server.

## Build slices

Each slice ends with something that works and can be checked. `npm run check` passes after every slice.
Slice 1 comes first because every way of adding content (MCP, paste-back, the central pipeline) needs it;
it doesn't depend on slice 0.

### Slice 0 · Supabase settings (you, in the dashboard, about 5 minutes)

1. **Authentication → OAuth Server**: turn on _OAuth 2.1 server capabilities_.
2. Same page: set **Authorization path** to `/oauth/consent`, and turn on **Dynamic client registration**.
3. **Authentication → URL Configuration**: Site URL is `http://localhost:3000` for now.
4. **Project Settings → JWT Keys**: check the project uses an asymmetric key (ES256/RS256). Supabase
   recommends it for OAuth. Switch if it still shows only the legacy HS256 secret.

### Slice 1 · Storage and display (no AI yet)

- Migration `content_units`: `id`, `user_id`, `topic_id`, `type` (`note` / `mcq`), `title`, `body` (jsonb),
  `sources` (jsonb, not empty), `status` (`draft` / `reviewed`), `created_by` (e.g. `claude-mcp`),
  timestamps. RLS "own rows", explicit grants, `notify pgrst`. Tested in PGlite first.
- `src/features/content/`: `queries.ts`, `actions.ts` (mark reviewed, delete with Undo), `validate.ts`
  (+ test).
- Prepare page: a topic opens its notes (rendered markdown, with numbered source links) and its questions
  (practice mode, showing the explanation and source after answering).
- Check: insert one sample note by hand in the SQL editor and see it on the page.

### Slice 2 · MCP server, read-only

- Install `mcp-handler@^2`, `@modelcontextprotocol/server@^2`, `zod@^4`. Read the installed types for the
  exact `withMcpAuth` options before writing code: the online docs page for it was missing.
- `src/app/api/mcp/route.ts`: thin, like our pages. Tools live in `src/features/mcp/tools/*.ts`.
- `src/lib/supabase/token.ts`: verify the bearer token with `supabase.auth.getClaims(token)`, then make a
  Supabase client that sends that token, so every query runs as that user under RLS.
- `src/app/.well-known/oauth-protected-resource/route.ts`: tells Claude that Supabase
  (`https://<project>.supabase.co/auth/v1`) is where to sign in.
- **Proxy change:** `/api/mcp` and `/.well-known/*` must skip the "signed out → /login" redirect. They
  answer with 401 themselves.
- Check with the MCP Inspector, then with Claude Code
  (`claude mcp add --transport http telos http://localhost:3000/api/mcp`).

### Slice 3 · Consent page

- `src/app/oauth/consent/page.tsx`: reads `authorization_id`, loads it with
  `supabase.auth.oauth.getAuthorizationDetails()`, shows "**Claude** wants to read your tracks and save
  notes" with Approve / Deny. If you already approved, it skips straight back.
- A Server Action calls `approveAuthorization()` or `denyAuthorization()` and redirects to the
  `redirect_url` Supabase returns.
- **Fix found while planning:** the proxy sends signed-out visitors to `/login?next=<path>` but drops the
  query string, which would lose `authorization_id`. Keep it.
- Check: the full sign-in from Claude Code works end to end, and a read tool returns your real tracks.

### Slice 4 · Write tools

- `save_note` and `save_questions`, cleaned with `lib/validation.ts` plus the slice 1 validators (URLs must
  be http(s), quotes capped at ~300 characters, 4 options, one correct answer).
- Tests for the validators.
- Check: ask Claude Code to research one topic and save it; review it on the Prepare page.

### Slice 5 · Deploy and connect claude.ai

- Deploy to Vercel (free) with the same two public env vars. Add the production URL to Supabase's Site URL
  and redirect URLs.
- claude.ai: **Settings → Connectors → Add custom connector**, URL `https://<app>.vercel.app/api/mcp`.
  Claude's servers call it from the internet, which is why localhost can't work here. The Free plan allows
  one custom connector; paid plans allow more.

### Slice 6 · Plugin

- A Claude Code plugin that bundles the connector (`.mcp.json`) and a **research skill**: trusted sources per
  track kind, "cite everything", "short quotes only", "never copy past-paper questions", "check existing
  content first", the note format.
- For claude.ai, upload the same skill as a custom skill.
- Check the current plugin and skill formats in the docs at this point; they change often.

### Slice 7 · Write it down

- ARCHITECTURE: add a "Bring your own Claude" section (it changes the AI cost picture in §7).
- CHANGELOG entries for each slice.

### Slice 8 (later) · Paste-back import, for any AI

- The topic page offers **"Research with any AI"**: it copies a ready-made prompt (topic, track, the
  research rules, and the exact JSON shape to answer in).
- You paste it into Claude, ChatGPT or Gemini, then paste the answer back. The app checks it with the same
  validators as `save_note` / `save_questions` and saves it as a draft.
- No connector, paid plan or deployment needed, so it works for users who don't have Claude.

## Risks and open questions

- **Reach:** most aspirants won't have a Claude plan or set up a connector (Free allows one). So "bring your
  own Claude" is a power-user feature. The public app still needs the shared, research-once pipeline in
  ARCHITECTURE §6, and slice 8 covers users without Claude.
- **Beta:** Supabase's OAuth server is in beta and may change. It's free during the beta; each signed-in
  user counts toward monthly active users.
- **Open registration:** dynamic client registration lets any MCP client _ask_ to connect. Nothing happens
  without a signed-in user approving on the consent page, and sign-in is limited by `ALLOWED_EMAILS`.
- **Token reach:** the OAuth token is a normal user token, so outside our tools it could do anything the
  user can through Supabase's API (still only their own rows). Later, tighten RLS for tokens that carry a
  `client_id` claim (for example, allow inserting into `content_units` but no deletes elsewhere).
- **Spec drift:** the 2026-07-28 MCP spec prefers Client ID Metadata Documents over dynamic client
  registration. Supabase supports registration today; check Claude still connects if that changes.
- **Quality:** Claude might still get facts wrong. Notes start as `draft` and every fact links to its source,
  so you can check before trusting.
- **Public version (later):** content written by one user's Claude stays private to that user. Sharing it
  with everyone on a track would need a review queue first.

## Sources

- Supabase: [OAuth 2.1 server](https://supabase.com/docs/guides/auth/oauth-server),
  [getting started](https://supabase.com/docs/guides/auth/oauth-server/getting-started),
  [MCP authentication](https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication),
  [token security](https://supabase.com/docs/guides/auth/oauth-server/token-security)
- [mcp-handler README](https://github.com/vercel/mcp-handler)
- Claude: [custom connectors with remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp),
  [connectors FAQ](https://claude.com/docs/connectors/faq)
