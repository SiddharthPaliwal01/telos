import Link from 'next/link';
import { trackLabel } from '@/features/tracks/labels';
import type { UserTrack } from '@/types';

/** One chip per track; links to `?track=<slug>`. */
export function TrackTabs({ tracks, currentId }: { tracks: UserTrack[]; currentId: string }) {
  return (
    <nav className="track-tabs" aria-label="Your tracks">
      {tracks.map(({ track, track_id }) => (
        <Link
          key={track_id}
          href={`/prepare?track=${track.slug}`}
          className="chip"
          aria-current={track_id === currentId ? 'page' : undefined}
        >
          {trackLabel(track)}
        </Link>
      ))}
    </nav>
  );
}
