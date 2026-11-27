import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '../core/ui/Icon';
import { NAV, SETTINGS_NAV, isActive, type NavEntry } from './nav';

function Entry({ entry, active }: { entry: NavEntry; active: boolean }): ReactNode {
  return (
    <Link
      to={entry.to}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-accent/15 text-accent' : 'text-fg hover:bg-surface-2'}`}
    >
      <Icon name={entry.icon} size={20} />
      {entry.label}
    </Link>
  );
}

/** Tablet/desktop navigation rail. */
export function Sidebar(): ReactNode {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="flex h-full w-56 flex-col gap-1 border-r border-line bg-surface p-3"
      data-testid="sidebar"
    >
      <Link to="/" className="mb-3 flex items-center gap-2 px-3 py-2 text-lg font-bold text-accent">
        <Icon name="pipe" size={24} filled />
        pipe
      </Link>
      {NAV.map((e) => (
        <Entry key={e.to} entry={e} active={isActive(pathname, e.to)} />
      ))}
      <div className="flex-1" />
      <Entry entry={SETTINGS_NAV} active={isActive(pathname, SETTINGS_NAV.to)} />
    </nav>
  );
}
