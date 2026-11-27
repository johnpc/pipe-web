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

/** Acceptance-test seam, mounted only with `?e2e=1` (see e2eHooks.ts). */
export function E2EBridge(): ReactNode {
  const { update } = useSettings();
  const library = useLibrary();
  const controller = usePlayerController();
  useEffect(() => {
    if (!isE2E(window.location.search)) return;
    window.pipe = createTestHooks(update, library, controller);
    return (): void => {
      delete window.pipe;
    };
  }, [update, library, controller]);
  return null;
}
