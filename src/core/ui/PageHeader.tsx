import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';
import { useLayout } from './useMediaQuery';

/** Phones have no sidebar, so a top-level screen's header carries the way into Settings. */
function SettingsLink(): ReactNode {
  return (
    <Link
      to="/settings"
      aria-label="Settings"
      title="Settings"
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-2"
    >
      <Icon name="settings" size={22} />
    </Link>
  );
}

/** Sticky page title with an optional back control and trailing control cluster. */
export function PageHeader({
  title,
  children,
  back,
  top = false,
}: {
  title: string;
  children?: ReactNode;
  back?: ReactNode;
  /** A tab-bar screen: on phones it gets the Settings gear at the trailing end. */
  top?: boolean;
}): ReactNode {
  const phone = useLayout() === 'phone';
  return (
    <header
      className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur"
      style={{ paddingTop: 'calc(0.75rem + var(--safe-top))' }}
    >
      {back}
      <h1 className="min-w-0 flex-1 truncate text-xl font-bold">{title}</h1>
      {children}
      {top && phone ? <SettingsLink /> : null}
    </header>
  );
}
