import { useState, type ReactNode } from 'react';
import { Button } from '../../core/ui/Button';

/** A titled section whose body mounts (and so fetches) only once shown — comments and transcript on the detail page. */
export function Disclosure({
  title,
  testId,
  defaultOpen = false,
  children,
}: {
  title: string;
  testId: string;
  defaultOpen?: boolean;
  children: ReactNode;
}): ReactNode {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section aria-label={title} data-testid={testId}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted">{title}</h3>
        <Button variant="ghost" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'}
        </Button>
      </div>
      {open ? children : null}
    </section>
  );
}
