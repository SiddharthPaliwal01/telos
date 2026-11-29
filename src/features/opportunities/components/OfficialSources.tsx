import { trackLabel } from '@/features/tracks/labels';
import type { UserTrack } from '@/types';
import { OFFICIAL_SOURCES } from '../official-sources';
import { LinkTile } from './LinkTile';

/** Official websites for the user's exam tracks, plus a few per category. */
export function OfficialSources({ examTracks }: { examTracks: UserTrack[] }) {
  const trackSites = examTracks.filter((t) => t.track.official_url);
  const trackUrls = new Set(trackSites.map((t) => t.track.official_url));
  const categories = [...new Set(examTracks.map((t) => t.track.category.slug))];
  const extraSites = categories
    .flatMap((slug) => OFFICIAL_SOURCES[slug] ?? [])
    .filter((site) => !trackUrls.has(site.url));

  return (
    <div className="link-grid">
      {trackSites.map(({ track, track_id }) => (
        <LinkTile
          key={track_id}
          href={track.official_url!}
          title={trackLabel(track)}
          note={track.conducting_body}
          seed={track.slug}
        />
      ))}
      {extraSites.map((site) => (
        <LinkTile key={site.url} href={site.url} title={site.name} note={site.note} />
      ))}
    </div>
  );
}
