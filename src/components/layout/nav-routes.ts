/** Pages in the main navigation, grouped for the sidebar. */
export const NAV_ROUTES = [
  { href: '/dashboard', label: 'Dashboard', short: 'Home', icon: 'home', group: 'Overview' },
  {
    href: '/opportunities',
    label: 'Opportunities',
    short: 'Jobs',
    icon: 'search',
    group: 'Job hunt',
  },
  {
    href: '/applications',
    label: 'My applications',
    short: 'Applied',
    icon: 'briefcase',
    group: 'Job hunt',
  },
  { href: '/calendar', label: 'Calendar', short: 'Dates', icon: 'calendar', group: 'Job hunt' },
  { href: '/prepare', label: 'Prepare', short: 'Study', icon: 'book', group: 'Prepare' },
  {
    href: '/practice',
    label: 'Practice & mocks',
    short: 'Practice',
    icon: 'target',
    group: 'Prepare',
  },
  { href: '/progress', label: 'Progress', short: 'Progress', icon: 'chart', group: 'Prepare' },
  { href: '/profile', label: 'Profile & tracks', short: 'You', icon: 'user', group: 'You' },
] as const;

/** The five shown in the phone tab bar. */
export const TAB_BAR_ROUTES = ['/dashboard', '/opportunities', '/prepare', '/practice', '/profile'];

export const isActiveRoute = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
