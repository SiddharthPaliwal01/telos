import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { buildSyllabus } from '@/features/prepare/syllabus';
import { isMissingTable } from '@/lib/supabase/errors';
import { uuid } from '@/lib/validation';
import type { Topic, TopicStatus } from '@/types';

/**
 * Reads for the MCP tools. Unlike the pages' queries (which find the user from cookies),
 * these take the caller's client and id, because Claude signs in with a token.
 * Results are plain objects shaped for Claude to read, not for the screen.
 */

type Db = SupabaseClient;

function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Couldn't load ${what}: ${result.error.message}`);
  return result.data;
}

/** The user's tracks with target dates, plus their study preferences. */
export async function myTracks(db: Db, userId: string) {
  const [tracks, profile] = await Promise.all([
    db
      .from('user_tracks')
      .select(
        'target_date, priority, track:tracks(slug, name, short_name, kind, conducting_body, official_url, category:categories(name))',
      )
      .eq('user_id', userId)
      .order('priority'),
    db.from('profiles').select('daily_minutes, language').eq('id', userId).maybeSingle(),
  ]);

  return {
    tracks: check(tracks, 'your tracks'),
    daily_study_minutes: profile.data?.daily_minutes ?? null,
    language: profile.data?.language ?? 'en',
  };
}

/** A track's syllabus: sections → topics, with the user's status and saved item count. */
export async function topicsForTrack(db: Db, userId: string, trackSlug: string) {
  const track = check(
    await db.from('tracks').select('id, name, kind').eq('slug', trackSlug).maybeSingle(),
    'the track',
  );
  if (!track) return null;

  const [topics, progress, content] = await Promise.all([
    db
      .from('topics')
      .select('id, track_id, parent_id, name, weight, sort_order')
      .eq('track_id', track.id),
    db.from('topic_progress').select('topic_id, status').eq('user_id', userId),
    db.from('content_units').select('topic_id').eq('user_id', userId),
  ]);

  const statusOf = new Map<string, TopicStatus>(
    (progress.data ?? []).map((row) => [row.topic_id, row.status as TopicStatus]),
  );
  const savedCount = new Map<string, number>();
  if (!isMissingTable(content.error)) {
    for (const { topic_id: topicId } of content.data ?? []) {
      savedCount.set(topicId, (savedCount.get(topicId) ?? 0) + 1);
    }
  }

  return {
    track: { slug: trackSlug, name: track.name, kind: track.kind },
    sections: buildSyllabus(check(topics, 'topics') as Topic[]).map((section) => ({
      section: section.name,
      topics: section.topics.map((topic) => ({
        topic_id: topic.id,
        name: topic.name,
        my_status: statusOf.get(topic.id) ?? 'not_started',
        saved_notes_and_questions: savedCount.get(topic.id) ?? 0,
      })),
    })),
  };
}

/** Where the user is struggling: topics in progress, open mistakes, and mock weak areas. */
export async function weakSpots(db: Db, userId: string) {
  const [learning, mistakes, mocks] = await Promise.all([
    db
      .from('topic_progress')
      .select('topic:topics(id, name, track:tracks(slug))')
      .eq('user_id', userId)
      .eq('status', 'learning'),
    db
      .from('error_log')
      .select('subject, topic_text, reason, rule_to_remember, created_at')
      .eq('user_id', userId)
      .eq('resolved', false)
      .order('created_at', { ascending: false })
      .limit(30),
    db
      .from('mock_results')
      .select('taken_on, name, weak_areas')
      .eq('user_id', userId)
      .not('weak_areas', 'is', null)
      .order('taken_on', { ascending: false })
      .limit(5),
  ]);

  return {
    topics_in_progress: (check(learning, 'topic progress') ?? []).map((row) => row.topic),
    open_mistakes: check(mistakes, 'the error log'),
    recent_mock_weak_areas: check(mocks, 'mock results'),
  };
}

/** What's already saved for a topic, so Claude adds to it instead of repeating it. */
export async function topicContent(db: Db, userId: string, topicId: string) {
  const id = uuid(topicId);
  if (!id) return null;

  const [topic, content] = await Promise.all([
    db.from('topics').select('id, name, track:tracks(slug, name)').eq('id', id).maybeSingle(),
    db
      .from('content_units')
      .select('id, type, title, body, status, sources')
      .eq('user_id', userId)
      .eq('topic_id', id)
      .order('created_at'),
  ]);
  const found = check(topic, 'the topic');
  if (!found) return null;
  if (isMissingTable(content.error)) {
    return { topic: found, notes: [], questions: [], note: 'Notes are not set up yet.' };
  }

  const units = check(content, 'saved notes') ?? [];
  return {
    topic: found,
    notes: units
      .filter((unit) => unit.type === 'note')
      .map((unit) => ({
        id: unit.id,
        title: unit.title,
        status: unit.status,
        markdown: (unit.body as { markdown: string }).markdown,
        source_urls: (unit.sources as { url: string }[]).map((source) => source.url),
      })),
    questions: units
      .filter((unit) => unit.type === 'mcq')
      .map((unit) => ({
        id: unit.id,
        question: (unit.body as { question: string }).question,
        status: unit.status,
      })),
  };
}
