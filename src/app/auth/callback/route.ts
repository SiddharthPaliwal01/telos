import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

/**
 * The link in the sign-in email lands here. We swap the one-time code in the URL
 * for a session cookie, then continue to the page the user wanted.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const nextParam = params.get('next') ?? '/dashboard';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard';

  const supabase = await createClient();
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const type = params.get('type') as EmailOtpType | null;

  let signedIn = false;
  if (code) {
    signedIn = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    signedIn = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  const destination = signedIn ? next : '/login?error=link';
  return NextResponse.redirect(new URL(destination, request.nextUrl.origin));
}
