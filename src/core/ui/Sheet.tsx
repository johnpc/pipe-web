import { useEffect, type ReactNode } from 'react';
import { IconButton } from './Button';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** `full` covers the viewport (the full player); `menu` is a bottom action sheet / centered dialog. */
  size?: 'full' | 'menu';
  testId?: string;
}

/** A modal layer that closes on Escape and backdrop click; bottom sheet on phones, dialog on wide screens. */
export function Sheet({ open, onClose, title, children, size = 'menu', testId }: SheetProps): ReactNode {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return (): void => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  const panel =
    size === 'full'
      ? 'inset-0'
      : 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl md:inset-auto md:top-1/2 md:left-1/2 md:w-[28rem] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl';
  return (
    <div className="fixed inset-0 z-40" role="presentation">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} data-testid="sheet-backdrop" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid={testId}
        className={`absolute flex flex-col overflow-hidden bg-surface shadow-float ${panel}`}
        style={{ paddingBottom: size === 'menu' ? 'var(--safe-bottom)' : undefined }}
      >
        {title ? (
          <header className="flex items-center justify-between px-4 pt-3 pb-1">
            <h2 className="text-base font-semibold">{title}</h2>
            <IconButton icon="close" label="Close" onClick={onClose} />
          </header>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
