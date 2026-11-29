import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorLog } from '@/features/practice/components/ErrorLog';
import { MockLog } from '@/features/practice/components/MockLog';
import { getMistakes, getMocks } from '@/features/practice/queries';
import { getOnboardedProfile } from '@/features/profile/queries';
import { trackLabel } from '@/features/tracks/labels';
import { getMyTracks, getPatterns } from '@/features/tracks/queries';

export const metadata: Metadata = { title: 'Practice & mocks' };

export default function PracticePage() {
  return (
    <>
      <PageHead
        eyebrow="Prepare"
        title="Practice & mocks"
        description="Log the mocks you take and the questions you get wrong. Your weak topics show up in Progress."
      />
      <Suspense fallback={<Skeleton lines={5} />}>
        <Practice />
      </Suspense>
    </>
  );
}

async function Practice() {
  await getOnboardedProfile();
  const myTracks = await getMyTracks();
  const [mocks, mistakes, patterns] = await Promise.all([
    getMocks(),
    getMistakes(),
    getPatterns(myTracks.map((t) => t.track_id)),
  ]);

  const tracks = myTracks.map(({ track_id, track }) => ({
    id: track_id,
    label: trackLabel(track),
    stages: patterns.get(track_id) ?? [],
  }));
  // Suggest section names (Quant, English…) as subjects in the error log.
  const subjects = [
    ...new Set(tracks.flatMap((t) => t.stages.flatMap((s) => s.sections.map((x) => x.name)))),
  ];

  return (
    <div className="stack">
      <MockLog tracks={tracks} mocks={mocks} />
      <ErrorLog tracks={tracks} subjects={subjects} mistakes={mistakes} />
    </div>
  );
}
