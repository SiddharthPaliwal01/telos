'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import { trackOpportunity } from '../actions';

/** Adds an opening to My applications; shows "Tracked" afterwards. */
export function TrackButton({
  opportunityId,
  tracked,
}: {
  opportunityId: string;
  tracked: boolean;
}) {
  const [isTracked, setIsTracked] = useState(tracked);
  const { run, pending } = useAction();
  const toast = useToast();
  const router = useRouter();

  if (isTracked) {
    return (
      <Link className="btn small" href="/applications">
        <Icon name="check" /> Tracked
      </Link>
    );
  }

  function track() {
    run(async () => {
      const result = await trackOpportunity(opportunityId);
      if (result.error) return toast(result.error);
      setIsTracked(true);
      toast('Added to My applications', {
        action: 'View',
        onAction: () => router.push('/applications'),
      });
    });
  }

  return (
    <button type="button" className="small primary" onClick={track} disabled={pending}>
      <Icon name="plus" /> {pending ? 'Adding…' : 'Track'}
    </button>
  );
}
