'use server';

import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import { isoDate, numberInRange, optionalText, text } from '@/lib/validation';
import type { ActionResult, ErrorEntry, MockResult } from '@/types';
import type { MistakeDraft, MockDraft } from './types';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

export async function addMock(draft: MockDraft): Promise<ActionResult> {
  const takenOn = isoDate(draft.takenOn);
  const name = text(draft.name, 120);
  if (!takenOn) return { error: 'Pick the date you took it.' };
  if (!name) return { error: 'Give the mock a name.' };

  const scores = scoreSections(draft);
  if ('error' in scores) return scores;

  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { error } = await session.supabase.from('mock_results').insert({
    user_id: session.userId,
    track_id: optionalText(draft.trackId, 40),
    taken_on: takenOn,
    name,
    platform: optionalText(draft.platform, 60),
    stage: optionalText(draft.stage, 60),
    section_scores: scores.sectionScores,
    total: scores.total,
    max_total: scores.max,
    percentile: numberInRange(draft.percentile, 0, 100),
    weak_areas: optionalText(draft.weakAreas, 300),
  });
  return error ? { error: error.message } : {};
}

/**
 * Adds up the section scores. Qualifying sections (like Computer Knowledge in
 * Tier 2) are stored but don't count towards the total. With no sections,
 * the total and maximum typed by hand are used.
 */
function scoreSections(draft: MockDraft) {
  const sectionScores: Record<string, { score: number; max: number }> = {};
  let total = 0;
  let max = 0;

  for (const section of draft.sections) {
    const score = numberInRange(section.score, -1000, 1000);
    if (score === null) continue;
    sectionScores[text(section.name, 80)] = { score, max: section.max };
    if (!section.qualifying) {
      total += score;
      max += section.max;
    }
  }

  if (Object.keys(sectionScores).length === 0) {
    const typedTotal = numberInRange(draft.total, -1000, 10000);
    const typedMax = numberInRange(draft.maxTotal, 1, 10000);
    if (typedTotal === null || typedMax === null) {
      return { error: 'Enter section scores, or a total and maximum.' };
    }
    return { sectionScores, total: typedTotal, max: typedMax };
  }
  return { sectionScores, total: Math.round(total * 100) / 100, max };
}

export async function deleteMock(id: string): Promise<ActionResult<{ deleted: MockResult }>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { data, error } = await session.supabase
    .from('mock_results')
    .delete()
    .eq('id', id)
    .eq('user_id', session.userId)
    .select('*')
    .single();
  return error ? { error: error.message } : { deleted: data };
}

export async function restoreMock(mock: MockResult): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { error } = await session.supabase
    .from('mock_results')
    .insert({ ...mock, user_id: session.userId });
  return error ? { error: error.message } : {};
}

// ---------------------------------------------------------------------------
// Error log
// ---------------------------------------------------------------------------

export async function addMistake(draft: MistakeDraft): Promise<ActionResult> {
  const topic = text(draft.topic, 120);
  if (!topic) return { error: 'Add the topic.' };

  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { error } = await session.supabase.from('error_log').insert({
    user_id: session.userId,
    track_id: optionalText(draft.trackId, 40),
    subject: optionalText(draft.subject, 80),
    topic_text: topic,
    reason: optionalText(draft.reason, 60),
    rule_to_remember: optionalText(draft.rule, 500),
  });
  return error ? { error: error.message } : {};
}

export async function setMistakeFixed(id: string, fixed: boolean): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { error } = await session.supabase
    .from('error_log')
    .update({ resolved: fixed })
    .eq('id', id)
    .eq('user_id', session.userId);
  return error ? { error: error.message } : {};
}

export async function deleteMistake(id: string): Promise<ActionResult<{ deleted: ErrorEntry }>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { data, error } = await session.supabase
    .from('error_log')
    .delete()
    .eq('id', id)
    .eq('user_id', session.userId)
    .select('*')
    .single();
  return error ? { error: error.message } : { deleted: data };
}

export async function restoreMistake(mistake: ErrorEntry): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { error } = await session.supabase
    .from('error_log')
    .insert({ ...mistake, user_id: session.userId });
  return error ? { error: error.message } : {};
}
