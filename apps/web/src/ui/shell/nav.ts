import type { IconName } from '@/ui/primitives/Icon';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

/** The five places in the app: sidebar on laptops, bottom tabs on phones (design spec §5). */
export const NAV: NavItem[] = [
  { href: '/home/', label: 'Home', icon: 'home' },
  { href: '/learn/', label: 'Learn', icon: 'learn' },
  { href: '/practice/', label: 'Practice', icon: 'practice' },
  { href: '/exam/', label: 'Exam', icon: 'exam' },
  { href: '/settings/', label: 'Me', icon: 'me' },
];

/** True when `pathname` (as usePathname gives it, without the base path) is inside `href`. */
export function isCurrent(pathname: string, href: string): boolean {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return path === href || path.startsWith(href);
}
