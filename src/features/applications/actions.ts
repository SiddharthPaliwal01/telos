'use server';

import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import { todayISO } from '@/lib/dates';
import { isValidStatus, notAppliedYet } from '@/lib/status';
import type { ActionResult, Application, ApplicationKind } from '@/types';
import type { ApplicationDraft } from './draft';
import { importLegacyData, type ImportSummary } from './legacy-import';
import { toApplicationRow } from './to-row';

/** Creates a new application, or updates it when the draft has an id. */
export async function saveApplication(
  draft: ApplicationDraft,
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { supabase, userId } = session;

  const row = toApplicationRow(draft);
  if (!row.title) return { error: 'Add a title.' };

  if (draft.id) {
    const { error } = await supabase
      .from('applications')
      .update(row)
      .eq('id', draft.id)
      .eq('user_id', userId);
    return error ? { error: error.message } : { id: draft.id };
  }

  const { data, error } = await supabase
    .from('applications')
    .insert({ ...row, user_id: userId })
    .select('id')
    .single();
  return error ? { error: error.message } : { id: data.id };
}

export async function updateStatus(id: string, status: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { supabase, userId } = session;

  const { data: app } = await supabase
    .from('applications')
    .select('kind, applied_on')
    .eq('id', id)
    .eq('user_id', userId)
    .single();
  if (!app) return { error: 'That application no longer exists.' };
  if (!isValidStatus(app.kind as ApplicationKind, status)) return { error: 'Unknown status.' };

  const changes: { status: string; applied_on?: string } = { status };
  if (!notAppliedYet(status) && !app.applied_on) changes.applied_on = todayISO();

  const { error } = await supabase
    .from('applications')
    .update(changes)
    .eq('id', id)
    .eq('user_id', userId);
  return error ? { error: error.message } : {};
}

/** Deletes an application and returns it, so the UI can offer "Undo". */
export async function deleteApplication(
  id: string,
): Promise<ActionResult<{ deleted: Application }>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { data, error } = await session.supabase
    .from('applications')
    .delete()
    .eq('id', id)
    .eq('user_id', session.userId)
    .select('*')
    .single();
  return error ? { error: error.message } : { deleted: data };
}

/** Puts back an application removed by `deleteApplication` (the Undo button). */
export async function restoreApplication(app: Application): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { error } = await session.supabase
    .from('applications')
    .insert({ ...app, user_id: session.userId });
  return error ? { error: error.message } : {};
}

/** Copies data from the original local Career Hub (personal edition only). */
export async function importFromOldApp(): Promise<ActionResult<ImportSummary>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  return importLegacyData(session.supabase, session.userId);
}
