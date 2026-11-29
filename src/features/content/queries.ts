import 'server-only';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { isMissingTable } from '@/lib/supabase/errors';
import { uuid } from '@/lib/validation';
import type { ContentUnit, Track } from '@/types';

export type TopicPageData = {
  topic: { id: string; name: string; section: string | null };
  track: Pick<Track, 'id' | 'slug' | 'name' | 'short_name' | 'kind'>;
  notes: Extract<ContentUnit, { type: 'note' }>[];
  questions: Extract<ContentUnit, { type: 'mcq' }>[];
  /** False until migration 3 has run in Supabase. */
  tableReady: boolean;
};

/** One topic with its track, section, and the user's notes and questions for it. */
export async function getTopicPage(topicId: string): Promise<TopicPageData> {
  const id = uuid(topicId);
  if (!id) notFound();

  const user = await getCurrentUser();
  const supabase = await createClient();
  const [topicResult, contentResult] = await Promise.all([
    supabase
      .from('topics')
      .select('id, name, parent_id, track:tracks(id, slug, name, short_name, kind)')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('content_units')
      .select('*')
      .eq('user_id', user.id)
      .eq('topic_id', id)
      .order('created_at'),
  ]);

  if (topicResult.error) throw new Error(`Couldn't load the topic: ${topicResult.error.message}`);
  if (!topicResult.data) notFound();

  const tableReady = !isMissingTable(contentResult.error);
  if (contentResult.error && tableReady) {
    throw new Error(`Couldn't load notes: ${contentResult.error.message}`);
  }

  const { parent_id: parentId, track, ...topic } = topicResult.data;
  const section = parentId
    ? ((await supabase.from('topics').select('name').eq('id', parentId).maybeSingle()).data?.name ??
      null)
    : null;

  const units = (contentResult.data ?? []) as ContentUnit[];
  return {
    topic: { ...topic, section },
    // Supabase can't tell from the query alone that a topic has exactly one track.
    track: track as unknown as TopicPageData['track'],
    notes: units.filter((unit) => unit.type === 'note'),
    questions: units.filter((unit) => unit.type === 'mcq'),
    tableReady,
  };
}

/** How many notes and questions the user has for each topic (topic id → count). */
export async function countContentByTopic(): Promise<Map<string, number>> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('content_units')
    .select('topic_id')
    .eq('user_id', user.id);

  // Before migration 3 runs the table doesn't exist: show no counts instead of crashing.
  if (isMissingTable(error)) return new Map();
  if (error) throw new Error(`Couldn't count notes: ${error.message}`);

  const counts = new Map<string, number>();
  for (const { topic_id: topicId } of data ?? []) {
    counts.set(topicId, (counts.get(topicId) ?? 0) + 1);
  }
  return counts;
}
