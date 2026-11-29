'use client';

import { useSyncExternalStore } from 'react';

function greetingFor(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 22) return 'Good evening';
  return 'Late-night study session';
}

const noSubscription = () => () => {};

/** "Good evening, Asha." Uses the viewer's clock; the server renders a neutral greeting. */
export function Greeting({ name }: { name?: string | null }) {
  const greeting = useSyncExternalStore(
    noSubscription,
    () => greetingFor(new Date().getHours()),
    () => 'Welcome back',
  );
  const firstName = (name ?? '').trim().split(' ')[0];
  return (
    <h1>
      {greeting}
      {firstName ? `, ${firstName}` : ''}.
    </h1>
  );
}
