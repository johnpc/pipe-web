// The vocabulary of the item playback lifecycle; the reducer is lifecycle.ts.
import type { MediaItem } from '../../library/models';
import type { PlaybackPhase } from './phase';

export interface LifecycleState {
  phase: PlaybackPhase;
  generation: number;
  item: MediaItem | null;
  /** Re-resolve attempts left for this item after a premature end or load failure. */
  retriesLeft: number;
  startAt: number;
}

export type LifecycleEvent =
  | { type: 'load'; item: MediaItem; startAt: number }
  | { type: 'resolved'; generation: number }
  | { type: 'resolveFailed'; generation: number; message: string }
  | { type: 'playerStarted' }
  | { type: 'status'; status: 'playing' | 'paused' | 'waiting' }
  | { type: 'ended'; reached: number; expected: number }
  | { type: 'loadFailed'; message: string }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'restored'; item: MediaItem; startAt: number }
  | { type: 'stop' };

export type LifecycleEffect =
  | { type: 'resolve'; item: MediaItem; generation: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'advance' }
  | { type: 'surfaceError'; message: string };

export interface Transition {
  state: LifecycleState;
  effects: LifecycleEffect[];
}

export const INITIAL_LIFECYCLE: LifecycleState = {
  phase: { kind: 'idle' },
  generation: 0,
  item: null,
  retriesLeft: 1,
  startAt: 0,
};
