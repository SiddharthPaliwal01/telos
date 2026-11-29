import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApplicationsBoard } from '@/features/applications/components/ApplicationsBoard';
import { getApplications, hasLegacyData } from '@/features/applications/queries';
import { getOnboardedProfile } from '@/features/profile/queries';
import { trackLabel } from '@/features/tracks/labels';
import { getMyTracks } from '@/features/tracks/queries';

export const metadata: Metadata = { title: 'My applications' };

export default function ApplicationsPage() {
  return (
    <>
      <PageHead
        eyebrow="Job hunt"
        title="My applications"
        description="Every exam and job you're tracking, with status, deadlines and notes."
      />
      <Suspense fallback={<Skeleton lines={4} />}>
        <Applications />
      </Suspense>
    </>
  );
}

async function Applications() {
  await getOnboardedProfile();
  const [applications, myTracks, legacyDataExists] = await Promise.all([
    getApplications(),
    getMyTracks(),
    hasLegacyData(),
  ]);
  const alreadyImported = applications.some((app) => app.details?.legacy_id);

  return (
    <ApplicationsBoard
      applications={applications}
      tracks={myTracks.map(({ track_id, track }) => ({ id: track_id, label: trackLabel(track) }))}
      canImport={legacyDataExists && !alreadyImported}
    />
  );
}
