import type { SponsorSegment } from '../../api/types';
import type { MediaItem } from '../../library/models';
import { INITIAL_LIFECYCLE, type LifecycleState, type PlaybackPhase } from '../domain/lifecycle';
import { EMPTY_QUEUE, type QueueState } from '../domain/queue';
import { SLEEP_OFF, type SleepTimer } from '../domain/sleepTimer';

/** Everything the UI reads about playback, published as one immutable snapshot. */
export interface PlayerSnapshot {
  queue: QueueState;
  lifecycle: LifecycleState;
  currentTime: number;
  duration: number;
  videoMode: boolean;
  rate: number;
  volume: number;
  muted: boolean;
  sleep: SleepTimer;
  sponsorSegments: SponsorSegment[];
  /** The last SponsorBlock skip, for a toast; cleared by the UI. */
  lastSkip: { category: string; at: number } | null;
  /** The surfaced error (lifecycle failed) — mirrors pipe's red mini-player line. */
  error: string | null;
}

export const INITIAL_SNAPSHOT: PlayerSnapshot = {
  queue: EMPTY_QUEUE,
  lifecycle: INITIAL_LIFECYCLE,
  currentTime: 0,
  duration: 0,
  videoMode: false,
  rate: 1,
  volume: 1,
  muted: false,
  sleep: SLEEP_OFF,
  sponsorSegments: [],
  lastSkip: null,
  error: null,
};

export function phaseOf(s: PlayerSnapshot): PlaybackPhase {
  return s.lifecycle.phase;
}

export function currentItem(s: PlayerSnapshot): MediaItem | null {
  return s.queue.items[s.queue.index] ?? null;
}
