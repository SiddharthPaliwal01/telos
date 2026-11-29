'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { text } from '@/lib/validation';

/**
 * The Approve / Deny buttons on /oauth/consent post here. Supabase records the decision
 * and gives back the address to return to (Claude's callback, with a one-time code on
 * approve or an "access_denied" error on deny). We send the browser there.
 */
export async function decideAuthorization(form: FormData) {
  const authorizationId = text(form.get('authorization_id'), 200);
  const approve = form.get('decision') === 'approve';
  if (!authorizationId) redirect('/dashboard');

  // createClient uses the signed-in user's cookies, so Supabase knows who is deciding.
  const supabase = await createClient();
  // skipBrowserRedirect: we're on the server, so we redirect ourselves below.
  const options = { skipBrowserRedirect: true };
  const { data, error } = approve
    ? await supabase.auth.oauth.approveAuthorization(authorizationId, options)
    : await supabase.auth.oauth.denyAuthorization(authorizationId, options);

  if (error || !data?.redirect_url) {
    redirect(`/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}&failed=1`);
  }
  redirect(data.redirect_url);
}
