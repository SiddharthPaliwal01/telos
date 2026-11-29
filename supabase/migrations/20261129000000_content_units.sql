-- Career Hub — 3: notes and practice questions for each topic (docs/MCP.md, slice 1).
-- For now every row belongs to one user: whatever their own Claude (or they) saved.
-- Later, shared content researched once per track can live here too (ARCHITECTURE §4).

create table public.content_units (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  type text not null check (type in ('note', 'mcq')),
  title text not null check (char_length(title) between 1 and 200),
  -- note: { "markdown": "..." }
  -- mcq:  { "question": "...", "options": ["a","b","c","d"], "answer": 0, "explanation": "..." }
  body jsonb not null,
  -- [{ "url": "https://...", "title": "...", "quote": "short supporting quote" }], never empty
  sources jsonb not null check (jsonb_typeof(sources) = 'array' and jsonb_array_length(sources) > 0),
  status text not null default 'draft' check (status in ('draft', 'reviewed')),
  created_by text not null default 'manual',  -- 'manual', 'claude-mcp', 'paste-back'…
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_units_user_topic_idx on public.content_units (user_id, topic_id);

create trigger content_units_updated_at before update on public.content_units
  for each row execute function public.set_updated_at();

alter table public.content_units enable row level security;
grant select, insert, update, delete on public.content_units to authenticated;
create policy "own rows" on public.content_units for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Make the new table visible to the API right away.
notify pgrst, 'reload schema';
