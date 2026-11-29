-- Career Hub — starter catalogue.
-- Only names, conducting bodies and official sites are seeded here. Exam patterns and
-- syllabi are filled in by the research pipeline from official sources (docs/ARCHITECTURE.md §6),
-- so most tracks start as research_status = 'needs_research'. SSC CGL is the reference track:
-- its Tier 1 syllabus comes from the notes in this folder and is marked unverified.

insert into public.categories (slug, name, sector, description, sort_order) values
  ('ssc',        'SSC',                 'government', 'Staff Selection Commission exams for central government posts', 10),
  ('banking',    'Banking',             'government', 'Public-sector bank and RBI recruitment', 20),
  ('railways',   'Railways',            'government', 'Railway Recruitment Board exams', 30),
  ('upsc',       'UPSC',                'government', 'Union Public Service Commission exams', 40),
  ('defence',    'Defence',             'government', 'Army, Navy, Air Force and paramilitary entries', 50),
  ('insurance',  'Insurance',           'government', 'Public-sector insurance company recruitment', 60),
  ('state',      'State government',    'government', 'State public service commissions and selection boards', 70),
  ('tech',       'Technology',          'private',    'Software, data and IT roles', 110),
  ('business',   'Business & finance',  'private',    'Analyst, finance, operations and management roles', 120),
  ('marketing',  'Sales & marketing',   'private',    'Sales, marketing and customer-facing roles', 130),
  ('design',     'Design & content',    'private',    'Design, writing and creative roles', 140);

insert into public.tracks (slug, category_id, kind, name, short_name, conducting_body, official_url, languages, sort_order)
select v.slug, c.id, v.kind, v.name, v.short_name, v.body, v.url, v.langs::text[], v.sort
from (values
  -- SSC
  ('ssc-cgl',        'ssc',       'exam', 'SSC Combined Graduate Level',            'SSC CGL',        'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 1),
  ('ssc-chsl',       'ssc',       'exam', 'SSC Combined Higher Secondary Level',    'SSC CHSL',       'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 2),
  ('ssc-mts',        'ssc',       'exam', 'SSC Multi-Tasking Staff',                'SSC MTS',        'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 3),
  ('ssc-cpo',        'ssc',       'exam', 'SSC Sub-Inspector in Delhi Police & CAPFs', 'SSC CPO',     'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 4),
  ('ssc-gd',         'ssc',       'exam', 'SSC Constable (GD)',                     'SSC GD',         'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 5),
  ('ssc-steno',      'ssc',       'exam', 'SSC Stenographer Grade C & D',           'SSC Steno',      'Staff Selection Commission', 'https://ssc.gov.in', '{en,hi}', 6),
  -- Banking
  ('ibps-po',        'banking',   'exam', 'IBPS Probationary Officer',              'IBPS PO',        'Institute of Banking Personnel Selection', 'https://www.ibps.in', '{en,hi}', 1),
  ('ibps-clerk',     'banking',   'exam', 'IBPS Clerk',                             'IBPS Clerk',     'Institute of Banking Personnel Selection', 'https://www.ibps.in', '{en,hi}', 2),
  ('ibps-rrb',       'banking',   'exam', 'IBPS RRB Officer & Office Assistant',    'IBPS RRB',       'Institute of Banking Personnel Selection', 'https://www.ibps.in', '{en,hi}', 3),
  ('sbi-po',         'banking',   'exam', 'SBI Probationary Officer',               'SBI PO',         'State Bank of India', 'https://sbi.co.in/web/careers', '{en,hi}', 4),
  ('sbi-clerk',      'banking',   'exam', 'SBI Junior Associate (Clerk)',           'SBI Clerk',      'State Bank of India', 'https://sbi.co.in/web/careers', '{en,hi}', 5),
  ('rbi-grade-b',    'banking',   'exam', 'RBI Grade B Officer',                    'RBI Grade B',    'Reserve Bank of India', 'https://opportunities.rbi.org.in', '{en,hi}', 6),
  ('rbi-assistant',  'banking',   'exam', 'RBI Assistant',                          'RBI Assistant',  'Reserve Bank of India', 'https://opportunities.rbi.org.in', '{en,hi}', 7),
  -- Railways
  ('rrb-ntpc',       'railways',  'exam', 'RRB Non-Technical Popular Categories',   'RRB NTPC',       'Railway Recruitment Boards', 'https://www.rrbapply.gov.in', '{en,hi}', 1),
  ('rrb-group-d',    'railways',  'exam', 'RRB Group D (Level 1)',                  'RRB Group D',    'Railway Recruitment Boards', 'https://www.rrbapply.gov.in', '{en,hi}', 2),
  ('rrb-alp',        'railways',  'exam', 'RRB Assistant Loco Pilot',               'RRB ALP',        'Railway Recruitment Boards', 'https://www.rrbapply.gov.in', '{en,hi}', 3),
  ('rrb-je',         'railways',  'exam', 'RRB Junior Engineer',                    'RRB JE',         'Railway Recruitment Boards', 'https://www.rrbapply.gov.in', '{en,hi}', 4),
  -- UPSC
  ('upsc-cse',       'upsc',      'exam', 'UPSC Civil Services',                    'UPSC CSE',       'Union Public Service Commission', 'https://upsc.gov.in', '{en,hi}', 1),
  ('upsc-capf',      'upsc',      'exam', 'UPSC CAPF Assistant Commandant',         'UPSC CAPF',      'Union Public Service Commission', 'https://upsc.gov.in', '{en,hi}', 2),
  ('upsc-cds',       'upsc',      'exam', 'UPSC Combined Defence Services',         'CDS',            'Union Public Service Commission', 'https://upsc.gov.in', '{en,hi}', 3),
  ('upsc-nda',       'upsc',      'exam', 'UPSC National Defence Academy',          'NDA',            'Union Public Service Commission', 'https://upsc.gov.in', '{en,hi}', 4),
  -- Defence
  ('afcat',          'defence',   'exam', 'Air Force Common Admission Test',        'AFCAT',          'Indian Air Force', 'https://afcat.cdac.in', '{en}', 1),
  ('army-agniveer',  'defence',   'exam', 'Indian Army Agniveer',                   'Army Agniveer',  'Indian Army', 'https://joinindianarmy.nic.in', '{en,hi}', 2),
  -- Insurance
  ('lic-aao',        'insurance', 'exam', 'LIC Assistant Administrative Officer',   'LIC AAO',        'Life Insurance Corporation of India', 'https://licindia.in/careers', '{en,hi}', 1),
  -- State
  ('state-psc',      'state',     'exam', 'State PSC (your state)',                 'State PSC',      'State Public Service Commission', null, '{en,hi}', 1),
  -- Private roles
  ('data-analyst',       'tech',      'role', 'Data Analyst',          null, null, null, '{en}', 1),
  ('software-engineer',  'tech',      'role', 'Software Engineer',     null, null, null, '{en}', 2),
  ('qa-engineer',        'tech',      'role', 'QA / Test Engineer',    null, null, null, '{en}', 3),
  ('it-support',         'tech',      'role', 'IT Support',            null, null, null, '{en}', 4),
  ('business-analyst',   'business',  'role', 'Business Analyst',      null, null, null, '{en}', 1),
  ('financial-analyst',  'business',  'role', 'Financial Analyst',     null, null, null, '{en}', 2),
  ('accountant',         'business',  'role', 'Accountant',            null, null, null, '{en}', 3),
  ('operations',         'business',  'role', 'Operations Executive',  null, null, null, '{en}', 4),
  ('product-manager',    'business',  'role', 'Product Manager',       null, null, null, '{en}', 5),
  ('digital-marketing',  'marketing', 'role', 'Digital Marketing',     null, null, null, '{en}', 1),
  ('sales',              'marketing', 'role', 'Sales Executive',       null, null, null, '{en}', 2),
  ('customer-success',   'marketing', 'role', 'Customer Success',      null, null, null, '{en}', 3),
  ('hr',                 'business',  'role', 'HR Executive',          null, null, null, '{en}', 6),
  ('ui-ux-designer',     'design',    'role', 'UI / UX Designer',      null, null, null, '{en}', 1),
  ('content-writer',     'design',    'role', 'Content Writer',        null, null, null, '{en}', 2)
) as v(slug, cat, kind, name, short_name, body, url, langs, sort)
join public.categories c on c.slug = v.cat;

-- ---------- SSC CGL reference data (from the notes in this folder, June 2026; unverified) ----------
update public.tracks set research_status = 'in_progress' where slug = 'ssc-cgl';

insert into public.track_patterns (track_id, version, stages, source_url, source_note, verified)
select id, 1, $json$
[
  { "name": "Tier 1", "qualifying": true, "duration_min": 60, "sectional_timer": true,
    "marking": { "correct": 2, "negative": 0.5 },
    "sections": [
      { "name": "General Intelligence & Reasoning", "questions": 25, "marks": 50, "minutes": 15 },
      { "name": "General Awareness",                "questions": 25, "marks": 50, "minutes": 15 },
      { "name": "Quantitative Aptitude",            "questions": 25, "marks": 50, "minutes": 15 },
      { "name": "English Comprehension",            "questions": 25, "marks": 50, "minutes": 15 }
    ] },
  { "name": "Tier 2 Paper I", "qualifying": false, "duration_min": 150,
    "marking": { "correct": 3, "negative": 1 },
    "sections": [
      { "name": "Mathematical Abilities",            "questions": 30, "marks": 90 },
      { "name": "Reasoning & General Intelligence",  "questions": 30, "marks": 90 },
      { "name": "English Language & Comprehension",  "questions": 45, "marks": 135 },
      { "name": "General Awareness",                 "questions": 25, "marks": 75 },
      { "name": "Computer Knowledge (qualifying)",   "questions": 20, "marks": 60, "minutes": 15, "qualifying": true },
      { "name": "Data Entry Speed Test (qualifying)", "questions": 1, "marks": 0, "minutes": 15, "qualifying": true }
    ] }
]
$json$::jsonb, 'https://ssc.gov.in', 'Based on the SSC CGL 2026 exam pattern (June 2026). Confirm against the official notice.', false
from public.tracks where slug = 'ssc-cgl';

-- Tier 1 syllabus as a two-level tree.
with t as (select id from public.tracks where slug = 'ssc-cgl'),
sections(name, ord) as (values
  ('General Intelligence & Reasoning', 1),
  ('General Awareness', 2),
  ('Quantitative Aptitude', 3),
  ('English Comprehension', 4)
),
ins as (
  insert into public.topics (track_id, name, sort_order)
  select t.id, s.name, s.ord from t, sections s
  returning id, name
)
insert into public.topics (track_id, parent_id, name, sort_order)
select (select id from t), ins.id, v.topic, v.ord
from (values
  ('General Intelligence & Reasoning', 'Analogy', 1),
  ('General Intelligence & Reasoning', 'Classification', 2),
  ('General Intelligence & Reasoning', 'Series', 3),
  ('General Intelligence & Reasoning', 'Coding & Decoding', 4),
  ('General Intelligence & Reasoning', 'Syllogism & Venn Diagrams', 5),
  ('General Intelligence & Reasoning', 'Blood Relations', 6),
  ('General Intelligence & Reasoning', 'Direction Sense', 7),
  ('General Intelligence & Reasoning', 'Order & Ranking', 8),
  ('General Intelligence & Reasoning', 'Visual & Spatial Reasoning', 9),
  ('General Intelligence & Reasoning', 'Paper Folding, Cutting & Embedded Figures', 10),
  ('General Awareness', 'History', 1),
  ('General Awareness', 'Geography', 2),
  ('General Awareness', 'Polity & Constitution', 3),
  ('General Awareness', 'Economics', 4),
  ('General Awareness', 'Science', 5),
  ('General Awareness', 'Static GK & Culture', 6),
  ('General Awareness', 'Current Affairs', 7),
  ('Quantitative Aptitude', 'Number System', 1),
  ('Quantitative Aptitude', 'Percentages, Ratio & Averages', 2),
  ('Quantitative Aptitude', 'Interest, Profit & Loss, Discount', 3),
  ('Quantitative Aptitude', 'Partnership, Mixture & Alligation', 4),
  ('Quantitative Aptitude', 'Time & Work, Time Speed & Distance', 5),
  ('Quantitative Aptitude', 'Algebra', 6),
  ('Quantitative Aptitude', 'Geometry', 7),
  ('Quantitative Aptitude', 'Mensuration', 8),
  ('Quantitative Aptitude', 'Trigonometry', 9),
  ('Quantitative Aptitude', 'Statistics & Data Interpretation', 10),
  ('English Comprehension', 'Grammar & Error Spotting', 1),
  ('English Comprehension', 'Vocabulary', 2),
  ('English Comprehension', 'Sentence Improvement & Voice/Narration', 3),
  ('English Comprehension', 'Cloze Test & Para Jumbles', 4),
  ('English Comprehension', 'Reading Comprehension', 5)
) as v(section, topic, ord)
join ins on ins.name = v.section;
