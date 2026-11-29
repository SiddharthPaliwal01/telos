import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types';

/** The signed-in user's profile (plus their email). */
export async function getProfile(): Promise<Profile> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return { ...(data ?? { id: user.id }), email: user.email } as Profile;
}

/** Like `getProfile`, but sends the user to onboarding until they've finished it. */
export async function getOnboardedProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile.onboarded_at) redirect('/onboarding');
  return profile;
}
