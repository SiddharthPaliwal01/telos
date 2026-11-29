'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/**
 * Runs a Server Action without freezing the page, then refreshes the server-rendered
 * data so the screen shows what was saved.
 *
 *   const { run, pending } = useAction();
 *   run(async () => { await saveSomething(); });
 */
export function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(work: () => Promise<void>) {
    startTransition(async () => {
      await work();
      router.refresh();
    });
  }

  return { run, pending };
}
