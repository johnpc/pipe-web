import { useEffect, type ReactNode } from 'react';
import { useLibrary } from '../core/library/libraryContext';
import type { FollowedChannel } from '../core/library/models';
import { usePlayerController } from '../core/player/react/playerContext';
import { useSettings } from '../core/settings/useSettings';
import type { Settings } from '../core/settings/settings';

export interface PipeTestHooks {
  setSettings(patch: Partial<Settings>): void;
  follow(channels: FollowedChannel[]): void;
  playerState(): {
    phase: string;
    title: string | null;
    currentTime: number;
    duration: number;
    queue: string[];
    index: number;
  };
}

declare global {
  interface Window {
    pipe?: PipeTestHooks;
  }
}

/**
 * Acceptance-test seam, mounted only with `?e2e=1`: lets a scenario set the fixture
 * instance and read the player phase without clicking through Settings every time.
 */
export function E2EBridge(): ReactNode {
  const { update } = useSettings();
  const library = useLibrary();
  const controller = usePlayerController();
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('e2e')) return;
    window.pipe = {
      setSettings: update,
      follow: (channels) => library.following.set(channels),
      playerState: () => {
        const s = controller.state.get();
        return {
          phase: s.lifecycle.phase.kind,
          title: s.queue.items[s.queue.index]?.title ?? null,
          currentTime: s.currentTime,
          duration: s.duration,
          queue: s.queue.items.map((i) => i.title),
          index: s.queue.index,
        };
      },
    };
    return (): void => {
      delete window.pipe;
    };
  }, [update, library, controller]);
  return null;
}
