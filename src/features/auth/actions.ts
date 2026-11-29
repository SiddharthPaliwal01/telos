'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isAllowedEmail } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

export type SignInState = { step: 'email' | 'code'; email?: string; next?: string; error?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow redirects to pages on this site (blocks "//evil.com"). */
const safeNextPath = (value: unknown) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/dashboard';

/** Step 1: email a sign-in link (and code) to the address. */
export async function sendSignInLink(_previous: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get('email') ?? '').trim();
  const next = safeNextPath(form.get('next'));

  if (!EMAIL.test(email)) return { step: 'email', next, error: 'Enter a valid email address.' };
  if (!isAllowedEmail(email)) {
    return {
      step: 'email',
      next,
      error: 'This Career Hub is private. That email is not on the allow-list.',
    };
  }

  const requestHeaders = await headers();
  const origin = requestHeaders.get('origin') ?? `http://${requestHeaders.get('host')}`;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error) return { step: 'email', email, next, error: error.message };
  return { step: 'code', email, next };
}

/** Step 2 (optional): sign in with the code from the email instead of the link. */
export async function verifySignInCode(
  _previous: SignInState,
  form: FormData,
): Promise<SignInState> {
  const email = String(form.get('email') ?? '');
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  const next = safeNextPath(form.get('next'));

  if (!/^\d{6,10}$/.test(code))
    return { step: 'code', email, next, error: 'Enter the code from the email.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (error) return { step: 'code', email, next, error: error.message };

  redirect(next);
}
