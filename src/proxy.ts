import { NextResponse, type NextRequest } from 'next/server';
import { isConfigured } from '@/lib/env';
import { redirectWithCookies, updateSession } from '@/lib/supabase/proxy';

/** Pages anyone can open without signing in. */
const PUBLIC_PATHS = ['/login', '/auth', '/setup'];

const isPublicPath = (path: string) =>
  PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Runs before every page request (Next.js "proxy", formerly "middleware"):
 * 1. No Supabase settings yet → show the setup guide.
 * 2. Refresh the login session cookie.
 * 3. Signed out on a private page → sign-in page (then back here afterwards).
 * 4. Signed in on "/", "/login" or "/setup" → dashboard.
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (!isConfigured()) {
    if (path === '/setup') return NextResponse.next();
    return NextResponse.redirect(new URL('/setup', request.url));
  }

  const { response, userId } = await updateSession(request);

  if (!userId && !isPublicPath(path)) {
    // Keep the query string too: the Claude consent page needs its ?authorization_id=… back.
    const wanted = path + request.nextUrl.search;
    const next = path === '/' ? '' : `?next=${encodeURIComponent(wanted)}`;
    return redirectWithCookies(request, response, `/login${next}`);
  }
  if (userId && ['/', '/login', '/setup'].includes(path)) {
    return redirectWithCookies(request, response, '/dashboard');
  }
  return response;
}

export const config = {
  // Skip static files and images: they don't need a session check.
  // Also skip the MCP endpoint and /.well-known: Claude signs in with a token, not cookies,
  // and those routes answer "401, sign in here" themselves instead of redirecting to /login.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/mcp|\\.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
