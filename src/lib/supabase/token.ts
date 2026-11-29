import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL, isAllowedEmail } from '@/lib/env';

/**
 * A Supabase client that acts as the owner of `accessToken`.
 *
 * Pages use cookies to know who you are; Claude (over MCP) sends a token in the
 * `Authorization` header instead. Every query made with this client runs as that user,
 * so the same row-level security rules apply: it can only see and change their rows.
 */
export function createTokenClient(accessToken: string) {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    // Nothing to remember or refresh on the server: the caller owns the token.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export type TokenUser = {
  userId: string;
  email: string;
  /** Which OAuth app the token was issued to (e.g. Claude). Missing for normal app sessions. */
  clientId: string;
  /** Seconds since 1970 when the token stops working. */
  expiresAt: number;
};

/**
 * Checks that a token was issued by our Supabase project, hasn't expired, and belongs to
 * someone allowed to use this app. Returns who it belongs to, or `null` if it isn't valid.
 */
export async function verifyAccessToken(accessToken: string): Promise<TokenUser | null> {
  const supabase = createTokenClient(accessToken);
  // getClaims checks the token's signature (against the project's public keys) and expiry.
  const { data, error } = await supabase.auth.getClaims(accessToken);
  if (error || !data) return null;

  const { sub, email, exp, client_id: clientId, role } = data.claims;
  if (role !== 'authenticated' || typeof sub !== 'string') return null;
  if (!isAllowedEmail(String(email ?? ''))) return null;

  return {
    userId: sub,
    email: String(email ?? ''),
    clientId: typeof clientId === 'string' ? clientId : '',
    expiresAt: Number(exp),
  };
}
