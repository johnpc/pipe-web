import { useEffect, type ReactNode } from 'react';
import { useStore } from '../store/useStore';
import { TOAST_MS, toasts, type ToastState, type Toasts } from './toast';

/** Dismisses the shown toast after TOAST_MS; a newer toast cancels the older timer. */
function useAutoDismiss(source: Toasts, state: ToastState): void {
  const id = state.kind === 'shown' ? state.id : null;
  useEffect(() => {
    if (id === null) return;
    const t = window.setTimeout(() => source.dismiss(id), TOAST_MS);
    return (): void => window.clearTimeout(t);
  }, [id, source]);
}

/** Renders the current toast above the mini player. */
export function Toaster({ source = toasts }: { source?: Toasts }): ReactNode {
  const state = useStore(source.state);
  useAutoDismiss(source, state);
  if (state.kind !== 'shown') return null;
  return (
    <div
      role="status"
      data-testid="toast"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center md:bottom-24"
    >
      <span className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg shadow-float">
        {state.message}
      </span>
    </div>
  );
}
