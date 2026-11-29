-- Career Hub — 2: topic progress for the Prepare page, and starter openings for the Opportunities feed.

-- Per-user progress on each syllabus topic / skill.
create table public.topic_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'learning', 'done')),
  confidence int check (confidence between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);
create trigger topic_progress_updated_at before update on public.topic_progress
  for each row execute function public.set_updated_at();

alter table public.topic_progress enable row level security;
grant select, insert, update, delete on public.topic_progress to authenticated;
create policy "own rows" on public.topic_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Openings found on 21 Nov 2026 via job-alert sites. Unverified until checked on the official site.
insert into public.opportunities (kind, title, org, track_ids, dates, eligibility, location, vacancies, source_url, trust, status)
select 'notification', v.title, v.org,
       coalesce((select array_agg(t.id) from public.tracks t where t.slug = any (v.slugs)), '{}'),
       jsonb_build_object('apply_by', v.apply_by), v.elig::jsonb, v.loc, v.vac, v.url, 'unverified', 'open'
from (values
  ('RRB Station Master (CEN 08/2026)', 'Railway Recruitment Boards', array['rrb-ntpc'], '2026-11-25', '{"qualification":"Graduate"}', 'All India', '1,265', 'https://www.rrbapply.gov.in'),
  ('UPSSSC Junior Engineer', 'UP Subordinate Services Selection Commission', array['state-psc'], '2026-11-27', '{"qualification":"Diploma","note":"Engineering diploma or degree"}', 'Uttar Pradesh', '1,536', 'https://upsssc.gov.in'),
  ('RRB Ministerial & Isolated Categories (CEN 09/2026)', 'Railway Recruitment Boards', array['rrb-ntpc','rrb-group-d'], '2026-12-04', '{}', 'All India', '191', 'https://www.rrbapply.gov.in'),
  ('SSC Stenographer Grade C & D', 'Staff Selection Commission', array['ssc-steno','ssc-chsl'], '2026-12-08', '{"qualification":"12th","note":"Shorthand skill test after the written exam"}', 'All India', '320', 'https://ssc.gov.in'),
  ('AFCAT 01/2027', 'Indian Air Force', array['afcat'], '2026-12-11', '{"qualification":"Graduate"}', 'All India', '284', 'https://afcat.cdac.in')
) as v(title, org, slugs, apply_by, elig, loc, vac, url);

-- Make the new table visible to the API right away.
notify pgrst, 'reload schema';
