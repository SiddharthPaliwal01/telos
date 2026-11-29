import { createMcpHandler, withMcpAuth } from 'mcp-handler';
import { verifyMcpToken } from '@/features/mcp/auth';
import { registerReadTools } from '@/features/mcp/tools/read-tools';

/**
 * The MCP endpoint Claude connects to: http://localhost:3000/api/mcp (see docs/MCP.md).
 * Every request needs a valid sign-in token. Without one, `withMcpAuth` answers 401 and
 * points Claude to /.well-known/oauth-protected-resource, which says where to sign in.
 */
const handler = createMcpHandler(
  (server) => {
    registerReadTools(server);
  },
  {
    serverInfo: { name: 'career-hub', version: '0.1.0' },
    instructions:
      "Career Hub is the user's exam and job preparation app. Start with get_my_tracks, then get_topics. Everything you read belongs to the signed-in user.",
  },
);

const authHandler = withMcpAuth(handler, verifyMcpToken, { required: true });

export { authHandler as GET, authHandler as POST, authHandler as DELETE };
