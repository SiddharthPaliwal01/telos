/**
 * Shapes of the data the app works with. They mirror the tables in
 * `supabase/migrations/`; if you change a table, update its type here too.
 */

// ---------------------------------------------------------------------------
// Catalogue: shared by everyone, read-only for users
// ---------------------------------------------------------------------------

export type Sector = 'government' | 'private';

export interface Category {
  id: string;
  slug: string;
  name: string;
  sector: Sector;
  description: string | null;
  sort_order: number;
}

export interface Track {
  id: string;
  slug: string;
  category_id: string;
  kind: 'exam' | 'role';
  name: string;
  short_name: string | null;
  description: string | null;
  conducting_body: string | null;
  official_url: string | null;
  languages: string[];
  research_status: 'needs_research' | 'in_progress' | 'researched';
  sort_order: number;
}

/** One section of an exam stage, e.g. "Quantitative Aptitude, 25 questions, 50 marks". */
export interface PatternSection {
  name: string;
  questions: number;
  marks: number;
  minutes?: number;
  qualifying?: boolean;
}

/** One stage of an exam, e.g. "Tier 1". */
export interface PatternStage {
  name: string;
  qualifying?: boolean;
  duration_min?: number;
  marking?: { correct: number; negative: number };
  sections: PatternSection[];
}

/** A syllabus topic (exams) or skill (roles). Top-level rows have no parent. */
export interface Topic {
  id: string;
  track_id: string;
  parent_id: string | null;
  name: string;
  weight: number | null;
  sort_order: number;
}

/** A government notification or private job posting in the shared feed. */
export interface Opportunity {
  id: string;
  kind: 'notification' | 'job';
  title: string;
  org: string | null;
  track_ids: string[];
  dates: { apply_by?: string; exam?: string };
  eligibility: EligibilityRules;
  location: string | null;
  salary: string | null;
  vacancies: string | null;
  fee: string | null;
  source_url: string | null;
  trust: 'official' | 'verified' | 'unverified';
  status: 'open' | 'closed';
}

/** Rules an opening sets. Any of them may be missing until researched. */
export interface EligibilityRules {
  age_min?: number;
  age_max?: number;
  age_cutoff?: string;
  qualification?: Qualification | 'Any';
  exp_min?: number;
  exp_max?: number;
  skills?: string[];
  note?: string;
}

// ---------------------------------------------------------------------------
// Personal data: each user only ever sees their own rows
// ---------------------------------------------------------------------------

export const RESERVATION_CATEGORIES = ['General', 'EWS', 'OBC', 'SC', 'ST'] as const;
export type ReservationCategory = (typeof RESERVATION_CATEGORIES)[number];

export const QUALIFICATIONS = ['10th', '12th', 'Diploma', 'Graduate', 'Postgraduate'] as const;
export type Qualification = (typeof QUALIFICATIONS)[number];

export type Goal = 'government' | 'private' | 'both';
export type StudyLanguage = 'en' | 'hi' | 'both';

export interface Profile {
  id: string;
  email?: string;
  name: string | null;
  dob: string | null;
  reservation_category: ReservationCategory | null;
  pwbd: boolean;
  extra_age_relaxation: number;
  home_state: string | null;
  qualification: Qualification | null;
  degree: string | null;
  passing_year: number | null;
  final_year: boolean;
  experience_years: number | null;
  skills: string[];
  preferred_locations: string[];
  expected_salary: string | null;
  goal: Goal | null;
  language: StudyLanguage;
  daily_minutes: number | null;
  onboarded_at: string | null;
}

/** A track the user picked, joined with the track and its category. */
export interface UserTrack {
  track_id: string;
  target_date: string | null;
  priority: number;
  track: Track & { category: Category };
}

export type ApplicationKind = 'government' | 'private';

export interface Application {
  id: string;
  user_id: string;
  opportunity_id: string | null;
  track_id: string | null;
  kind: ApplicationKind;
  title: string;
  org: string | null;
  link: string | null;
  location: string | null;
  status: string;
  applied_on: string | null;
  apply_by: string | null;
  exam_or_interview_on: string | null;
  events: { date: string; label: string }[];
  details: { salary?: string; vacancies?: string; fee?: string; legacy_id?: string };
  notes: string | null;
  created_at: string;
}

export type TopicStatus = 'not_started' | 'learning' | 'done';

export interface MockResult {
  id: string;
  track_id: string | null;
  taken_on: string;
  name: string;
  platform: string | null;
  stage: string | null;
  section_scores: Record<string, { score: number; max: number }>;
  total: number | null;
  max_total: number | null;
  percentile: number | null;
  weak_areas: string | null;
}

export interface ErrorEntry {
  id: string;
  track_id: string | null;
  subject: string | null;
  topic_text: string | null;
  reason: string | null;
  rule_to_remember: string | null;
  resolved: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Study content: notes and practice questions, always with sources
// ---------------------------------------------------------------------------

/** Where a fact came from. `quote` is a short passage that supports it. */
export interface Source {
  url: string;
  title: string;
  quote?: string;
}

export interface NoteBody {
  markdown: string;
}

/** A multiple-choice question. `answer` is the index (0–3) of the correct option. */
export interface McqBody {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export type ContentStatus = 'draft' | 'reviewed';

interface ContentBase {
  id: string;
  user_id: string;
  topic_id: string;
  title: string;
  sources: Source[];
  status: ContentStatus;
  created_by: string;
  created_at: string;
}

/**
 * One row of `content_units`. The `type` field tells TypeScript which `body` shape it has
 * (a "discriminated union"): check `unit.type === 'note'` and `unit.body.markdown` is known.
 */
export type ContentUnit =
  (ContentBase & { type: 'note'; body: NoteBody }) | (ContentBase & { type: 'mcq'; body: McqBody });

/** What every Server Action returns: `error` is set when something went wrong. */
export type ActionResult<T = object> = { error?: string } & Partial<T>;
