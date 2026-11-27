import type { IconName } from '../core/ui/Icon';

export interface NavEntry {
  to: string;
  label: string;
  icon: IconName;
}

/** pipe's tabs: Feed, Search, Recents, Following (+ Saved instead of Downloads on the web). */
export const NAV: NavEntry[] = [
  { to: '/', label: 'Feed', icon: 'feed' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/recents', label: 'Recents', icon: 'history' },
  { to: '/following', label: 'Following', icon: 'following' },
  { to: '/saved', label: 'Saved', icon: 'saved' },
];

export const SETTINGS_NAV: NavEntry = { to: '/settings', label: 'Settings', icon: 'settings' };

export function isActive(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
}
