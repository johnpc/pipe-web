import type { ReactNode } from 'react';

/** Sticky page title with an optional trailing control cluster. */
export function PageHeader({
  title,
  children,
  back,
}: {
  title: string;
  children?: ReactNode;
  back?: ReactNode;
}): ReactNode {
  return (
    <header
      className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur"
      style={{ paddingTop: 'calc(0.75rem + var(--safe-top))' }}
    >
      {back}
      <h1 className="min-w-0 flex-1 truncate text-xl font-bold">{title}</h1>
      {children}
    </header>
  );
}
