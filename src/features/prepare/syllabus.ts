import type { Topic } from '@/types';

export type SyllabusSection = { id: string; name: string; topics: { id: string; name: string }[] };

/** Turns flat topic rows into sections (top-level rows) holding their topics. */
export function buildSyllabus(topics: Topic[]): SyllabusSection[] {
  const bySortOrder = (a: Topic, b: Topic) => a.sort_order - b.sort_order;
  return topics
    .filter((topic) => !topic.parent_id)
    .sort(bySortOrder)
    .map((section) => ({
      id: section.id,
      name: section.name,
      topics: topics
        .filter((topic) => topic.parent_id === section.id)
        .sort(bySortOrder)
        .map(({ id, name }) => ({ id, name })),
    }))
    .filter((section) => section.topics.length > 0);
}
