// @stateMachine('Item playback lifecycle')
// The item lifecycle as a pure reducer (port of pipe's PlaybackLifecycle): an
// event goes in, a new state and a list of effects come out. The provider only
// performs effects. `generation` drops async results from a superseded load.
import type { MediaItem } from '../../library/models';

import type { PlaybackPhase } from './phase';

export type { PlaybackPhase } from './phase';
export { intendsToPlay, statusText } from './phase';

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

export const INITIAL_LIFECYCLE: LifecycleState = {
  phase: { kind: 'idle' },
  generation: 0,
  item: null,
  retriesLeft: 1,
  startAt: 0,
};
const RETRIES = 1;

export interface Transition {
  state: LifecycleState;
  effects: LifecycleEffect[];
}

function startLoad(s: LifecycleState, item: MediaItem, startAt: number, retriesLeft: number): Transition {
  const generation = s.generation + 1;
  return {
    state: { phase: { kind: 'resolving' }, generation, item, retriesLeft, startAt },
    effects: [{ type: 'resolve', item, generation }],
  };
}

function retryOrFail(s: LifecycleState, message: string, startAt: number): Transition {
  if (s.item && s.retriesLeft > 0) return startLoad(s, s.item, startAt, s.retriesLeft - 1);
  return {
    state: { ...s, phase: { kind: 'failed', message } },
    effects: [{ type: 'surfaceError', message }],
  };
}

export function reduce(s: LifecycleState, e: LifecycleEvent): Transition {
  const same = (phase: PlaybackPhase, effects: LifecycleEffect[] = []): Transition => ({
    state: { ...s, phase },
    effects,
  });
  switch (e.type) {
    case 'load':
      return startLoad(s, e.item, e.startAt, RETRIES);
    case 'resolved':
      return e.generation === s.generation
        ? same({ kind: 'loading' }, [{ type: 'play' }])
        : { state: s, effects: [] };
    case 'resolveFailed':
      return e.generation === s.generation ? retryOrFail(s, e.message, s.startAt) : { state: s, effects: [] };
    case 'playerStarted':
      return same({ kind: 'buffering' });
    case 'status':
      return reduceStatus(s, e.status);
    case 'ended':
      return e.reached + 2 < e.expected
        ? retryOrFail(s, 'Stream ended early', e.reached)
        : same(s.phase, [{ type: 'advance' }]);
    case 'loadFailed':
      return retryOrFail(s, e.message, s.startAt);
    case 'pause':
      return s.phase.kind === 'idle'
        ? { state: s, effects: [] }
        : same({ kind: 'paused' }, [{ type: 'pause' }]);
    case 'resume':
      return same(s.phase.kind === 'paused' ? { kind: 'playing' } : s.phase, [{ type: 'play' }]);
    case 'restored':
      return { state: { ...s, phase: { kind: 'paused' }, item: e.item, startAt: e.startAt }, effects: [] };
    case 'stop':
      return { state: { ...INITIAL_LIFECYCLE, generation: s.generation + 1 }, effects: [{ type: 'pause' }] };
  }
}

function reduceStatus(s: LifecycleState, status: 'playing' | 'paused' | 'waiting'): Transition {
  if (status === 'playing') return { state: { ...s, phase: { kind: 'playing' } }, effects: [] };
  if (status === 'paused') return { state: { ...s, phase: { kind: 'paused' } }, effects: [] };
  const intends = s.phase.kind === 'playing' || s.phase.kind === 'loading' || s.phase.kind === 'buffering';
  return { state: intends ? { ...s, phase: { kind: 'buffering' } } : s, effects: [] };
}
