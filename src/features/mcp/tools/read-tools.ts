import 'server-only';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { getCaller } from '../auth';
import { myTracks, topicContent, topicsForTrack, weakSpots } from '../queries';
import { fail, ok } from '../result';

// Read-only tools: they never change anything, which the annotation tells Claude.
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, openWorldHint: false } as const;

/**
 * The descriptions are written for Claude: they say when to use each tool and what
 * comes back, because that's all Claude knows about them.
 */
export function registerReadTools(server: McpServer) {
  server.registerTool(
    'get_my_tracks',
    {
      title: 'My tracks',
      description:
        "List the exams and job roles the user is preparing for (with target dates), plus their daily study time and language. Call this first to learn each track's slug.",
      annotations: READ_ONLY,
    },
    async (ctx) => {
      const { supabase, userId } = getCaller(ctx);
      return ok(await myTracks(supabase, userId));
    },
  );

  server.registerTool(
    'get_topics',
    {
      title: 'Syllabus topics',
      description:
        "A track's syllabus (exams) or skill map (roles): sections and topics, each with its topic_id, the user's status (not_started / learning / done) and how many notes and questions are already saved.",
      inputSchema: z.object({
        track: z.string().min(1).describe('Track slug from get_my_tracks, for example "ssc-cgl".'),
      }),
      annotations: READ_ONLY,
    },
    async ({ track }, ctx) => {
      const { supabase, userId } = getCaller(ctx);
      const result = await topicsForTrack(supabase, userId, track);
      return result ? ok(result) : fail(`No track with slug "${track}". Call get_my_tracks.`);
    },
  );

  server.registerTool(
    'get_weak_spots',
    {
      title: 'Weak spots',
      description:
        'Where the user is struggling: topics marked "learning", unfixed mistakes from their error log, and weak areas noted in recent mock tests. Use it to choose what to research next.',
      annotations: READ_ONLY,
    },
    async (ctx) => {
      const { supabase, userId } = getCaller(ctx);
      return ok(await weakSpots(supabase, userId));
    },
  );

  server.registerTool(
    'get_topic_content',
    {
      title: 'Saved notes for a topic',
      description:
        'The notes (full text and source URLs) and questions already saved for one topic. Check this before writing new material, so you add to it instead of repeating it.',
      inputSchema: z.object({
        topic_id: z.string().describe('A topic_id from get_topics.'),
      }),
      annotations: READ_ONLY,
    },
    async ({ topic_id: topicId }, ctx) => {
      const { supabase, userId } = getCaller(ctx);
      const result = await topicContent(supabase, userId, topicId);
      return result ? ok(result) : fail('No topic with that id. Use a topic_id from get_topics.');
    },
  );
}
