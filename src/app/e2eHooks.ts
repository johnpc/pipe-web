// The `window.pipe` acceptance-test seam (mounted by E2EBridge with `?e2e=1`):
// set the fixture instance, follow channels, read the player, seek.
import type { Library } from '../core/library/library';
import type { FollowedChannel } from '../core/library/models';
import type { PlayerController } from '../core/player/controller/controller';
import type { Settings } from '../core/settings/settings';

export interface PlayerProbe {
  phase: string;
  title: string | null;
  currentTime: number;
  duration: number;
  queue: string[];
  index: number;
}

export interface PipeTestHooks {
  setSettings(patch: Partial<Settings>): void;
  follow(channels: FollowedChannel[]): void;
  playerState(): PlayerProbe;
  /** Jump the playhead (a scenario's way to reach the end of a 30 s clip without waiting). */
  seek(seconds: number): void;
}

export function probe(controller: PlayerController): PlayerProbe {
  const s = controller.state.get();
  return {
    phase: s.lifecycle.phase.kind,
    title: s.queue.items[s.queue.index]?.title ?? null,
    currentTime: s.currentTime,
    duration: s.duration,
    queue: s.queue.items.map((i) => i.title),
    index: s.queue.index,
  };
}

export function createTestHooks(
  update: (patch: Partial<Settings>) => void,
  library: Library,
  controller: PlayerController,
): PipeTestHooks {
  return {
    setSettings: update,
    follow: (channels) => library.following.set(channels),
    playerState: () => probe(controller),
    seek: (seconds) => controller.seek(seconds),
  };
}

export function isE2E(search: string): boolean {
  return new URLSearchParams(search).has('e2e');
}
