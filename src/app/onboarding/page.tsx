import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { OnboardingWizard } from '@/features/onboarding/components/OnboardingWizard';
import { getProfile } from '@/features/profile/queries';
import { getCatalogue, getMyTracks } from '@/features/tracks/queries';

export const metadata: Metadata = { title: 'Set up your goals' };

export default function OnboardingPage() {
  return (
    <main className="center-page" id="main">
      <Suspense
        fallback={
          <div className="wizard">
            <Skeleton lines={5} />
          </div>
        }
      >
        <Wizard />
      </Suspense>
    </main>
  );
}

async function Wizard() {
  const [profile, { categories, tracks }, myTracks] = await Promise.all([
    getProfile(),
    getCatalogue(),
    getMyTracks(),
  ]);
  const chosen = myTracks.map(({ track_id, target_date }) => ({ track_id, target_date }));
  return (
    <OnboardingWizard categories={categories} tracks={tracks} profile={profile} chosen={chosen} />
  );
}
