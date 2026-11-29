'use server';

import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import { RUN_MIGRATIONS_MESSAGE, isMissingTable } from '@/lib/supabase/errors';
import { oneOf } from '@/lib/validation';
import type { ActionResult, TopicStatus } from '@/types';

const TOPIC_STATUSES: TopicStatus[] = ['not_started', 'learning', 'done'];

export async function setTopicStatus(topicId: string, status: TopicStatus): Promise<ActionResult> {
  if (!oneOf(status, TOPIC_STATUSES)) return { error: 'Unknown status.' };
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const { error } = await session.supabase
    .from('topic_progress')
    .upsert(
      { user_id: session.userId, topic_id: topicId, status },
      { onConflict: 'user_id,topic_id' },
    );

  if (isMissingTable(error)) return { error: RUN_MIGRATIONS_MESSAGE };
  return error ? { error: error.message } : {};
}
