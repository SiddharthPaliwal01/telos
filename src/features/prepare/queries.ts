import 'server-only';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { isMissingTable } from '@/lib/supabase/errors';
import type { TopicStatus } from '@/types';

/** The user's status for every topic they've touched (topic id → status). */
export async function getTopicProgress(): Promise<Map<string, TopicStatus>> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('topic_progress')
    .select('topic_id, status')
    .eq('user_id', user.id);

  // Before migration 2 runs the table doesn't exist: show no progress instead of crashing.
  if (isMissingTable(error)) return new Map();
  if (error) throw new Error(`Couldn't load topic progress: ${error.message}`);

  return new Map((data ?? []).map((row) => [row.topic_id, row.status as TopicStatus]));
}
