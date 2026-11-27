// @stateMachine('Item playback lifecycle')
// The item lifecycle as a pure reducer (port of pipe's PlaybackLifecycle): an
// event goes in, a new state and a list of effects come out. The provider only
// performs effects. `generation` drops async results from a superseded load.
import type { MediaItem } from '../../library/models';
import { isActive, type PlaybackPhase } from './phase';
import {
  INITIAL_LIFECYCLE,
  type LifecycleEffect,
  type LifecycleEvent,
  type LifecycleState,
  type Transition,
} from './lifecycleTypes';

export type { PlaybackPhase } from './phase';
export { intendsToPlay, statusText } from './phase';
export type { LifecycleEffect, LifecycleEvent, LifecycleState, Transition } from './lifecycleTypes';
export { INITIAL_LIFECYCLE } from './lifecycleTypes';

const RETRIES = 1;

type On<K extends LifecycleEvent['type']> = Extract<LifecycleEvent, { type: K }>;

const unchanged = (s: LifecycleState): Transition => ({ state: s, effects: [] });
const same = (s: LifecycleState, phase: PlaybackPhase, effects: LifecycleEffect[] = []): Transition => ({
  state: { ...s, phase },
  effects,
});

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

function onResolved(s: LifecycleState, e: On<'resolved'>): Transition {
  return e.generation === s.generation ? same(s, { kind: 'loading' }, [{ type: 'play' }]) : unchanged(s);
}

function onResolveFailed(s: LifecycleState, e: On<'resolveFailed'>): Transition {
  return e.generation === s.generation ? retryOrFail(s, e.message, s.startAt) : unchanged(s);
}

/**
 * 'waiting' only means buffering while the engine is meant to be playing, and an element
 * pause (or a rejected play()) cannot demote a terminal `failed` / `idle` phase.
 */
function onStatus(s: LifecycleState, status: On<'status'>['status']): Transition {
  if (status === 'playing') return same(s, { kind: 'playing' });
  const terminal = s.phase.kind === 'failed' || s.phase.kind === 'idle';
  if (status === 'paused') return terminal ? unchanged(s) : same(s, { kind: 'paused' });
  return isActive(s.phase) ? same(s, { kind: 'buffering' }) : unchanged(s);
}

/** An end more than 2 s short of the expected duration is a broken stream, not a finished item. */
function onEnded(s: LifecycleState, e: On<'ended'>): Transition {
  if (e.reached + 2 < e.expected) return retryOrFail(s, 'Stream ended early', e.reached);
  return same(s, s.phase, [{ type: 'advance' }]);
}

function onPause(s: LifecycleState): Transition {
  return s.phase.kind === 'idle' ? unchanged(s) : same(s, { kind: 'paused' }, [{ type: 'pause' }]);
}

function onResume(s: LifecycleState): Transition {
  return same(s, s.phase.kind === 'paused' ? { kind: 'playing' } : s.phase, [{ type: 'play' }]);
}

function onRestored(s: LifecycleState, e: On<'restored'>): Transition {
  return { state: { ...s, phase: { kind: 'paused' }, item: e.item, startAt: e.startAt }, effects: [] };
}

function onStop(s: LifecycleState): Transition {
  return { state: { ...INITIAL_LIFECYCLE, generation: s.generation + 1 }, effects: [{ type: 'pause' }] };
}

export function reduce(s: LifecycleState, e: LifecycleEvent): Transition {
  switch (e.type) {
    case 'load':
      return startLoad(s, e.item, e.startAt, RETRIES);
    case 'resolved':
      return onResolved(s, e);
    case 'resolveFailed':
      return onResolveFailed(s, e);
    case 'playerStarted':
      return same(s, { kind: 'buffering' });
    case 'status':
      return onStatus(s, e.status);
    case 'ended':
      return onEnded(s, e);
    case 'loadFailed':
      return retryOrFail(s, e.message, s.startAt);
    case 'pause':
      return onPause(s);
    case 'resume':
      return onResume(s);
    case 'restored':
      return onRestored(s, e);
    case 'stop':
      return onStop(s);
  }
}
