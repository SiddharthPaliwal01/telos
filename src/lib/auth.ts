import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * The signed-in user, for pages. Sends visitors who aren't signed in to /login.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect('/login');
  return { id: data.user.id, email: data.user.email ?? '' };
}

/**
 * The signed-in user plus a database client, for Server Actions.
 * Returns `null` instead of redirecting, so the action can reply with an error.
 * Always call this inside the action: never trust a user id sent by the browser.
 */
export async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { supabase, userId: data.user.id };
}

export const NOT_SIGNED_IN = { error: 'You are signed out. Sign in again and retry.' } as const;
