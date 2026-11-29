import 'server-only';
import type { AuthInfo } from '@modelcontextprotocol/server';
import { createTokenClient, verifyAccessToken } from '@/lib/supabase/token';

/**
 * Called by `withMcpAuth` for every request to /api/mcp. Returns who is calling, or
 * `undefined`, in which case the caller gets a 401 telling it where to sign in.
 */
export async function verifyMcpToken(
  _request: Request,
  bearerToken?: string,
): Promise<AuthInfo | undefined> {
  if (!bearerToken) return undefined;
  const user = await verifyAccessToken(bearerToken);
  if (!user) return undefined;

  return {
    token: bearerToken,
    clientId: user.clientId,
    scopes: [],
    expiresAt: user.expiresAt,
    extra: { userId: user.userId },
  };
}

/** Inside a tool: a database client acting as the caller, and their user id. */
export function getCaller(ctx: { http?: { authInfo?: AuthInfo } }) {
  const auth = ctx.http?.authInfo;
  const userId = auth?.extra?.userId;
  // withMcpAuth already rejected requests without a valid token, so this is a safety net.
  if (!auth || typeof userId !== 'string') throw new Error('Not signed in.');
  return { supabase: createTokenClient(auth.token), userId };
}
