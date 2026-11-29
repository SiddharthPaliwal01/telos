import { metadataCorsOptionsRequestHandler, protectedResourceHandler } from 'mcp-handler';
import { SUPABASE_URL } from '@/lib/env';

/**
 * Tells Claude where to sign in before using /api/mcp (the standard "protected resource
 * metadata", RFC 9728). The answer is our Supabase project's Auth, which runs the OAuth
 * sign-in and sends the user to our /oauth/consent page to approve.
 */
const handler = protectedResourceHandler({ authServerUrls: [`${SUPABASE_URL}/auth/v1`] });

// Browsers ask "may I read this?" (an OPTIONS request) before fetching from another site.
const corsHandler = metadataCorsOptionsRequestHandler();

export { handler as GET, corsHandler as OPTIONS };
