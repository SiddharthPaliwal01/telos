'use client';

import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { NAV_ROUTES, isActiveRoute } from './nav-routes';

/** Current page name in the phone top bar ("Career Hub" on the dashboard). */
export function TopbarTitle() {
  return (
    <Suspense fallback="Career Hub">
      <CurrentTitle />
    </Suspense>
  );
}

function CurrentTitle() {
  const pathname = usePathname();
  const route = NAV_ROUTES.find((r) => isActiveRoute(pathname, r.href));
  return <>{route && route.href !== '/dashboard' ? route.label : 'Career Hub'}</>;
}
