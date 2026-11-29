'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { NAV_ROUTES, isActiveRoute } from './nav-routes';

/** Sidebar links with a highlight that slides to the current page. */
export function SidebarNav() {
  // On pages with an unknown part in the URL (like /prepare/topic/[id]) the path isn't known
  // while building, so Next.js needs a fallback: the same links, none highlighted yet.
  return (
    <Suspense fallback={<SidebarLinks pathname="" />}>
      <CurrentSidebarLinks />
    </Suspense>
  );
}

function CurrentSidebarLinks() {
  return <SidebarLinks pathname={usePathname()} />;
}

function SidebarLinks({ pathname }: { pathname: string }) {
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<CSSProperties>({ opacity: 0 });

  // Move the highlight under the active link (and again when the window resizes).
  useEffect(() => {
    const place = () => {
      const active = navRef.current?.querySelector<HTMLAnchorElement>('a.active');
      setIndicator(
        active
          ? {
              opacity: 1,
              transform: `translateY(${active.offsetTop}px)`,
              height: active.offsetHeight,
            }
          : { opacity: 0 },
      );
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [pathname]);

  return (
    <nav id="nav" aria-label="Main" ref={navRef}>
      <span className="nav-indicator" aria-hidden="true" style={indicator} />
      {NAV_ROUTES.map((route, i) => {
        const startsGroup = route.group !== NAV_ROUTES[i - 1]?.group;
        const active = isActiveRoute(pathname, route.href);
        return (
          <span key={route.href} className="contents">
            {startsGroup && <div className="nav-label">{route.group}</div>}
            <Link
              href={route.href}
              className={active ? 'active' : ''}
              aria-current={active ? 'page' : undefined}
            >
              <Icon name={route.icon} />
              <span>{route.label}</span>
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
