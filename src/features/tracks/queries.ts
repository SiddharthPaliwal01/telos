import 'server-only';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Category, PatternStage, Topic, Track, UserTrack } from '@/types';

/** Every active category and track, for the onboarding picker. */
export async function getCatalogue(): Promise<{ categories: Category[]; tracks: Track[] }> {
  const supabase = await createClient();
  const [categories, tracks] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('tracks').select('*').eq('status', 'active').order('sort_order'),
  ]);
  if (categories.error) throw new Error(`Couldn't load categories: ${categories.error.message}`);
  if (tracks.error) throw new Error(`Couldn't load tracks: ${tracks.error.message}`);
  return { categories: categories.data, tracks: tracks.data };
}

/** The tracks the signed-in user picked, main track first. */
export async function getMyTracks(): Promise<UserTrack[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('user_tracks')
    .select('track_id, target_date, priority, track:tracks(*, category:categories(*))')
    .eq('user_id', user.id)
    .order('priority');
  if (error) throw new Error(`Couldn't load your tracks: ${error.message}`);
  return (data ?? []) as unknown as UserTrack[];
}

/** The latest exam pattern for each track that has one. */
export async function getPatterns(trackIds: string[]): Promise<Map<string, PatternStage[]>> {
  const patterns = new Map<string, PatternStage[]>();
  if (trackIds.length === 0) return patterns;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('track_patterns')
    .select('track_id, stages')
    .in('track_id', trackIds)
    .order('version', { ascending: false });
  if (error) throw new Error(`Couldn't load exam patterns: ${error.message}`);

  // Rows are newest first, so the first one per track wins.
  for (const row of data ?? []) {
    if (!patterns.has(row.track_id)) patterns.set(row.track_id, row.stages as PatternStage[]);
  }
  return patterns;
}

/** All syllabus topics / skills for the given tracks. */
export async function getTopics(trackIds: string[]): Promise<Topic[]> {
  if (trackIds.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('topics')
    .select('id, track_id, parent_id, name, weight, sort_order')
    .in('track_id', trackIds)
    .order('sort_order');
  if (error) throw new Error(`Couldn't load topics: ${error.message}`);
  return data ?? [];
}

/** How many leaf topics (not section headings) each track has. */
export function countTopicsByTrack(topics: Topic[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const topic of topics) {
    if (topic.parent_id) counts.set(topic.track_id, (counts.get(topic.track_id) ?? 0) + 1);
  }
  return counts;
}
