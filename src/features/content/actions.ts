'use server';

import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import { oneOf, uuid } from '@/lib/validation';
import type { ActionResult, ContentStatus, ContentUnit } from '@/types';

const STATUSES: ContentStatus[] = ['draft', 'reviewed'];

/** Mark a note or question as checked by you ("reviewed"), or back to "draft". */
export async function setContentStatus(id: string, status: ContentStatus): Promise<ActionResult> {
  const contentId = uuid(id);
  if (!contentId || !oneOf(status, STATUSES)) return { error: 'Invalid request.' };
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { error } = await session.supabase
    .from('content_units')
    .update({ status })
    .eq('id', contentId)
    .eq('user_id', session.userId);
  return error ? { error: error.message } : {};
}

/** Delete one note or question. Returns the deleted row so the toast can offer Undo. */
export async function deleteContent(id: string): Promise<ActionResult<{ deleted: ContentUnit }>> {
  const contentId = uuid(id);
  if (!contentId) return { error: 'Invalid request.' };
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { data, error } = await session.supabase
    .from('content_units')
    .delete()
    .eq('id', contentId)
    .eq('user_id', session.userId)
    .select('*')
    .single();
  return error ? { error: error.message } : { deleted: data };
}

/** Put back a row that was just deleted (the toast's Undo button). */
export async function restoreContent(unit: ContentUnit): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  // Never trust the user id sent back from the browser: always use the session's.
  const { error } = await session.supabase
    .from('content_units')
    .insert({ ...unit, user_id: session.userId });
  return error ? { error: error.message } : {};
}
