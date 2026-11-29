'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { NAV_ROUTES, TAB_BAR_ROUTES, isActiveRoute } from './nav-routes';

/** Bottom navigation shown on phones instead of the sidebar. */
export function TabBar() {
  const pathname = usePathname();
  const routes = NAV_ROUTES.filter((route) => TAB_BAR_ROUTES.includes(route.href));

  return (
    <nav className="tabbar" aria-label="Quick navigation">
      {routes.map((route) => {
        const active = isActiveRoute(pathname, route.href);
        return (
          <Link
            key={route.href}
            href={route.href}
            className={active ? 'active' : ''}
            aria-current={active ? 'page' : undefined}
          >
            <Icon name={route.icon} />
            <span>{route.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}
