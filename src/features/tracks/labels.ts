import type { Track } from '@/types';

/** "SSC CGL" if there's a short name, else the full name. */
export const trackLabel = (track: Pick<Track, 'short_name' | 'name'>) =>
  track.short_name ?? track.name;
