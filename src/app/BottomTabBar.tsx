import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '../core/ui/Icon';
import { NAV, isActive } from './nav';

/** Phone navigation: five tabs above the home indicator. */
export function BottomTabBar(): ReactNode {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="grid grid-cols-5 border-t border-line bg-surface"
      style={{ paddingBottom: 'var(--safe-bottom)' }}
      data-testid="tab-bar"
    >
      {NAV.map((e) => {
        const active = isActive(pathname, e.to);
        return (
          <Link
            key={e.to}
            to={e.to}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? 'text-accent' : 'text-muted'}`}
          >
            <Icon name={e.icon} size={22} />
            {e.label}
          </Link>
        );
      })}
    </nav>
  );
}
