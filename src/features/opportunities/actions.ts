'use server';

import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import type { ActionResult } from '@/types';

/** Copies an opening from the shared feed into the user's own applications. */
export async function trackOpportunity(
  opportunityId: string,
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { supabase, userId } = session;

  const { data: existing } = await supabase
    .from('applications')
    .select('id')
    .eq('user_id', userId)
    .eq('opportunity_id', opportunityId)
    .maybeSingle();
  if (existing) return { id: existing.id };

  const [{ data: opening }, { data: myTracks }] = await Promise.all([
    supabase.from('opportunities').select('*').eq('id', opportunityId).single(),
    supabase.from('user_tracks').select('track_id').eq('user_id', userId).order('priority'),
  ]);
  if (!opening) return { error: 'That opening no longer exists.' };

  // Link it to the user's highest-priority track that this opening belongs to.
  const trackIds = (myTracks ?? []).map((row) => row.track_id);
  const trackId = trackIds.find((id) => (opening.track_ids as string[]).includes(id)) ?? null;
  const kind = opening.kind === 'notification' ? 'government' : 'private';
  const details = { vacancies: opening.vacancies, salary: opening.salary, fee: opening.fee };

  const { data, error } = await supabase
    .from('applications')
    .insert({
      user_id: userId,
      opportunity_id: opening.id,
      track_id: trackId,
      kind,
      status: kind === 'government' ? 'Interested' : 'Saved',
      title: opening.title,
      org: opening.org,
      link: opening.source_url,
      location: opening.location,
      apply_by: opening.dates?.apply_by ?? null,
      exam_or_interview_on: opening.dates?.exam ?? null,
      details: Object.fromEntries(Object.entries(details).filter(([, value]) => value)),
      notes:
        opening.trust === 'unverified'
          ? 'Found via a job-alert site. Confirm dates and eligibility on the official site.'
          : null,
    })
    .select('id')
    .single();
  return error ? { error: error.message } : { id: data.id };
}
