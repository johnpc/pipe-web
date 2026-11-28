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
  error: string | null;
  /** Decoded video frames (−1 when the browser cannot count) — proof that pictures render, not just audio. */
  videoFrames: number;
  volume: number;
  muted: boolean;
  /** The locale the current item plays in (resolved on load) — proves a language switch reloaded it. */
  audioLanguage: string | null;
  /** Recent engine events, newest last. */
  log: string[];
}

export interface PipeTestHooks {
  setSettings(patch: Partial<Settings>): void;
  follow(channels: FollowedChannel[]): void;
  playerState(): PlayerProbe;
  /** Jump the playhead (a scenario's way to reach the end of a 30 s clip without waiting). */
  seek(seconds: number): void;
}

function queueProbe(
  s: ReturnType<PlayerController['state']['get']>,
): Pick<PlayerProbe, 'title' | 'queue' | 'index'> {
  return {
    title: s.queue.items[s.queue.index]?.title ?? null,
    queue: s.queue.items.map((i) => i.title),
    index: s.queue.index,
  };
}

export function probe(controller: PlayerController): PlayerProbe {
  const s = controller.state.get();
  return {
    ...queueProbe(s),
    phase: s.lifecycle.phase.kind,
    currentTime: s.currentTime,
    duration: s.duration,
    error: s.error,
    videoFrames: controller.videoFrames(),
    volume: s.volume,
    muted: s.muted,
    audioLanguage: s.audioLanguage,
    log: [...controller.engineLog()],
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
