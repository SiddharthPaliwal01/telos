import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ActionResult } from '@/types';
import { emptyDraft } from './draft';
import { toApplicationRow } from './to-row';

/**
 * Personal edition only: imports data from the original single-user app,
 * which kept JSON files in `../career-hub/data` next to this project.
 */

export const LEGACY_DATA_FILE = (name: string) =>
  path.resolve(process.cwd(), '..', 'career-hub', 'data', name);

export type ImportSummary = { applications: number; mocks: number; mistakes: number };

// Shapes of the old app's JSON files (only the fields we use).
type OldApplication = {
  id: string;
  type: 'government' | 'private';
  title: string;
  org?: string;
  link?: string;
  location?: string;
  status: string;
  deadline?: string;
  examDate?: string;
  appliedOn?: string;
  salary?: string;
  vacancies?: string;
  fee?: string;
  notes?: string;
  events?: { date: string; label: string }[];
};
type OldMock = {
  date: string;
  name: string;
  platform?: string;
  tier?: string;
  sections?: Record<string, number>;
  total: number;
  max: number;
  percentile?: number;
  weak?: string;
};
type OldMistake = {
  subject?: string;
  topic?: string;
  type?: string;
  note?: string;
  resolved?: boolean;
};

async function readJson<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(LEGACY_DATA_FILE(name), 'utf8')) as T;
  } catch {
    return null;
  }
}

export async function importLegacyData(
  supabase: SupabaseClient,
  userId: string,
): Promise<ActionResult<ImportSummary>> {
  const [oldApps, prep] = await Promise.all([
    readJson<OldApplication[]>('opportunities.json'),
    readJson<{ mocks?: OldMock[]; errors?: OldMistake[] }>('prep.json'),
  ]);
  if (!oldApps && !prep) return { error: 'No data found in career-hub/data.' };

  const applications = await importApplications(supabase, userId, oldApps ?? []);
  if ('error' in applications) return { error: applications.error };
  const mocks = await importMocks(supabase, userId, prep?.mocks ?? []);
  const mistakes = await importMistakes(supabase, userId, prep?.errors ?? []);

  return { applications: applications.count, mocks, mistakes };
}

/** Skips anything imported before (tracked by `details.legacy_id`). */
async function importApplications(
  supabase: SupabaseClient,
  userId: string,
  oldApps: OldApplication[],
) {
  const { data: existing } = await supabase
    .from('applications')
    .select('details')
    .eq('user_id', userId);
  const alreadyImported = new Set(
    (existing ?? []).map((row) => (row.details as { legacy_id?: string })?.legacy_id),
  );

  // Link each one to a track whose name appears in its title, e.g. "SSC CGL 2026".
  const { data: tracks } = await supabase.from('tracks').select('id, short_name, name');
  const findTrack = (title: string) =>
    (tracks ?? []).find((t) => title.toLowerCase().includes((t.short_name ?? t.name).toLowerCase()))
      ?.id;

  const rows = oldApps
    .filter((old) => old.id && old.title && !alreadyImported.has(old.id))
    .map((old) => {
      const row = toApplicationRow({
        ...emptyDraft(old.type),
        status: old.status,
        title: old.title,
        org: old.org ?? '',
        link: old.link ?? '',
        location: old.location ?? '',
        applyBy: old.deadline ?? '',
        examOrInterviewOn: old.examDate ?? '',
        appliedOn: old.appliedOn ?? '',
        salary: old.salary ?? '',
        vacancies: old.vacancies ?? '',
        fee: old.fee ?? '',
        notes: old.notes ?? '',
        events: (old.events ?? []).map((e) => `${e.date} ${e.label}`).join('\n'),
      });
      return {
        ...row,
        user_id: userId,
        track_id: findTrack(old.title) ?? null,
        details: { ...row.details, legacy_id: old.id },
      };
    });

  if (rows.length === 0) return { count: 0 };
  const { error } = await supabase.from('applications').insert(rows);
  return error ? { error: error.message } : { count: rows.length };
}

/** Only imports mocks when the user has none yet, so it's safe to run twice. */
async function importMocks(supabase: SupabaseClient, userId: string, oldMocks: OldMock[]) {
  const { count } = await supabase
    .from('mock_results')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (count || oldMocks.length === 0) return 0;

  const rows = oldMocks.map((mock) => ({
    user_id: userId,
    taken_on: mock.date,
    name: mock.name,
    platform: mock.platform ?? null,
    stage: mock.tier ?? null,
    section_scores: Object.fromEntries(
      Object.entries(mock.sections ?? {}).map(([section, score]) => [section, { score, max: 0 }]),
    ),
    total: mock.total,
    max_total: mock.max,
    percentile: mock.percentile ?? null,
    weak_areas: mock.weak ?? null,
  }));
  const { error } = await supabase.from('mock_results').insert(rows);
  return error ? 0 : rows.length;
}

/** Only imports mistakes when the error log is empty. */
async function importMistakes(supabase: SupabaseClient, userId: string, oldMistakes: OldMistake[]) {
  const { count } = await supabase
    .from('error_log')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (count || oldMistakes.length === 0) return 0;

  const rows = oldMistakes.map((mistake) => ({
    user_id: userId,
    subject: mistake.subject ?? null,
    topic_text: mistake.topic ?? null,
    reason: mistake.type ?? null,
    rule_to_remember: mistake.note ?? null,
    resolved: Boolean(mistake.resolved),
  }));
  const { error } = await supabase.from('error_log').insert(rows);
  return error ? 0 : rows.length;
}
