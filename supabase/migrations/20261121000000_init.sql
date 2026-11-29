-- Career Hub — initial schema (personal edition, ready to grow into the public app).
-- See docs/ARCHITECTURE.md §4. Catalogue tables are shared and read-only for users;
-- per-user tables are protected by row-level security (each user sees only their rows).

-- ---------- helpers ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- Catalogue (shared by everyone)
-- =========================================================

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sector text not null check (sector in ('government', 'private')),
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid not null references public.categories (id) on delete restrict,
  kind text not null check (kind in ('exam', 'role')),
  name text not null,
  short_name text,
  description text,
  conducting_body text,          -- e.g. "Staff Selection Commission" (exams)
  official_url text,
  languages text[] not null default array['en'],
  research_status text not null default 'needs_research'
    check (research_status in ('needs_research', 'in_progress', 'researched')),
  status text not null default 'active' check (status in ('active', 'draft', 'retired')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tracks_category_idx on public.tracks (category_id);

-- Exam stages / hiring rounds. Versioned: a new notification can change the pattern.
create table public.track_patterns (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  version int not null default 1,
  effective_from date,
  stages jsonb not null,          -- [{ name, qualifying, duration_min, sections:[{name, questions, marks, negative, minutes}] }]
  source_url text,
  source_note text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (track_id, version)
);

-- Syllabus topics (exam) or skills (role), as a tree.
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  parent_id uuid references public.topics (id) on delete cascade,
  name text not null,
  kind text not null default 'syllabus' check (kind in ('syllabus', 'skill')),
  weight numeric,                 -- filled from past-paper analysis later
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index topics_track_idx on public.topics (track_id);
create index topics_parent_idx on public.topics (parent_id);

-- Where opportunities and research material come from.
create table public.sources (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references public.tracks (id) on delete cascade,
  url text not null,
  name text not null,
  type text not null check (type in ('official', 'aggregator', 'job_api', 'ats_board', 'reference')),
  crawl_frequency interval,
  last_hash text,
  last_checked_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Notifications (government) and postings (private), deduplicated.
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('notification', 'job')),
  title text not null,
  org text,
  track_ids uuid[] not null default '{}',
  dates jsonb not null default '{}',        -- { apply_by, exam, admit_card, ... }
  eligibility jsonb not null default '{}',  -- { age_min, age_max, age_cutoff, qualification, exp_min, exp_max, skills[] }
  location text,
  salary text,
  vacancies text,
  fee text,
  source_id uuid references public.sources (id) on delete set null,
  source_url text,
  trust text not null default 'unverified' check (trust in ('official', 'verified', 'unverified')),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index opportunities_tracks_idx on public.opportunities using gin (track_ids);

-- =========================================================
-- Per user
-- =========================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  dob date,
  reservation_category text check (reservation_category in ('General', 'EWS', 'OBC', 'SC', 'ST')),
  pwbd boolean not null default false,
  extra_age_relaxation int not null default 0,
  home_state text,
  qualification text check (qualification in ('10th', '12th', 'Diploma', 'Graduate', 'Postgraduate')),
  degree text,
  passing_year int,
  final_year boolean not null default false,
  experience_years numeric,
  skills text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  expected_salary text,
  goal text check (goal in ('government', 'private', 'both')),
  language text not null default 'en',
  daily_minutes int,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_tracks (
  user_id uuid not null references auth.users (id) on delete cascade,
  track_id uuid not null references public.tracks (id) on delete cascade,
  target_date date,
  priority int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  track_id uuid references public.tracks (id) on delete set null,
  kind text not null check (kind in ('government', 'private')),
  title text not null,
  org text,
  link text,
  location text,
  status text not null,
  applied_on date,
  apply_by date,
  exam_or_interview_on date,
  events jsonb not null default '[]',      -- [{ date, label }]
  details jsonb not null default '{}',     -- salary, vacancies, fee, eligibility…
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_user_idx on public.applications (user_id);

create table public.mock_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track_id uuid references public.tracks (id) on delete set null,
  taken_on date not null,
  name text not null,
  platform text,
  stage text,
  section_scores jsonb not null default '{}',  -- { "Quant": { score, max }, ... }
  total numeric,
  max_total numeric,
  percentile numeric,
  weak_areas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index mock_results_user_idx on public.mock_results (user_id);

create table public.error_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track_id uuid references public.tracks (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  subject text,
  topic_text text,
  reason text,
  rule_to_remember text,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index error_log_user_idx on public.error_log (user_id);

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['categories','tracks','track_patterns','topics','sources','opportunities',
                           'profiles','user_tracks','applications','mock_results','error_log']
  loop
    execute format('create trigger %I_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------- create a profile row for every new account ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- API access (explicit, so it works even when Supabase's
-- "Grant API access to new tables automatically" is off)
-- =========================================================

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.tracks, public.track_patterns, public.topics, public.opportunities
  to anon, authenticated;
grant select on public.sources to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_tracks, public.applications, public.mock_results, public.error_log
  to authenticated;

-- =========================================================
-- Row-level security
-- =========================================================

-- Catalogue: anyone can read, nobody can write through the API (admin tools use the service role).
alter table public.categories enable row level security;
alter table public.tracks enable row level security;
alter table public.track_patterns enable row level security;
alter table public.topics enable row level security;
alter table public.sources enable row level security;
alter table public.opportunities enable row level security;

create policy "catalogue readable" on public.categories for select to anon, authenticated using (true);
create policy "catalogue readable" on public.tracks for select to anon, authenticated using (status <> 'draft');
create policy "catalogue readable" on public.track_patterns for select to anon, authenticated using (true);
create policy "catalogue readable" on public.topics for select to anon, authenticated using (true);
create policy "catalogue readable" on public.sources for select to authenticated using (true);
create policy "catalogue readable" on public.opportunities for select to anon, authenticated using (true);

-- Per user: each person can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.user_tracks enable row level security;
alter table public.applications enable row level security;
alter table public.mock_results enable row level security;
alter table public.error_log enable row level security;

create policy "own profile: read" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "own profile: insert" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "own profile: update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own rows" on public.user_tracks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on public.applications for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on public.mock_results for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own rows" on public.error_log for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
