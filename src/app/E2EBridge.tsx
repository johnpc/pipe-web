import { useEffect, type ReactNode } from 'react';
import { useLibrary } from '../core/library/libraryContext';
import { usePlayerController } from '../core/player/react/playerContext';
import { useSettings } from '../core/settings/useSettings';
import { createTestHooks, isE2E, type PipeTestHooks } from './e2eHooks';

declare global {
  interface Window {
    pipe?: PipeTestHooks;
  }
}

// Read once, at load: a YouTube-shaped address redirects before any effect runs, and the
// redirect does not carry `?e2e=1` along (the page keeps YouTube's exact query string).
const ENABLED = typeof window !== 'undefined' && isE2E(window.location.search);

/** Acceptance-test seam, mounted only with `?e2e=1` on the first address loaded (see e2eHooks.ts). */
export function E2EBridge({ enabled = ENABLED }: { enabled?: boolean }): ReactNode {
  const { update } = useSettings();
  const library = useLibrary();
  const controller = usePlayerController();
  useEffect(() => {
    if (!enabled) return;
    window.pipe = createTestHooks(update, library, controller);
    return (): void => {
      delete window.pipe;
    };
  }, [enabled, update, library, controller]);
  return null;
}
