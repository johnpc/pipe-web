// Starting, advancing, stopping and resuming items — the commands that touch
// both the lifecycle and the queue.
import { upsertFront } from '../../library/listOps';
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import type { LifecycleEvent } from '../domain/lifecycle';
import * as Q from '../domain/queue';
import type { ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';
import { savePosition } from './progress';

export interface SessionCommands {
  load(item: MediaItem, startAt?: number): void;
  playIndex(index: number): void;
  advance(): void;
  stop(): void;
  resume(): void;
}

export function createSessionCommands(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
  dispatch: (e: LifecycleEvent) => void,
): SessionCommands {
  const load = (item: MediaItem, startAt = 0): void => {
    deps.library.recents.set((list) =>
      upsertFront(list, { ...item, watchedAt: (deps.now ?? Date.now)() }, (r) => r.videoId),
    );
    state.set((s) => ({
      ...s,
      currentTime: startAt,
      duration: item.duration,
      sponsorSegments: [],
      error: null,
    }));
    dispatch({ type: 'load', item, startAt });
  };
  const playIndex = (index: number): void => {
    state.set((s) => ({ ...s, queue: Q.jump(s.queue, index) }));
    const item = currentItem(state.get());
    if (item) load(item);
  };
  const stop = (): void => {
    savePosition(deps, state.get());
    deps.engine.stop();
    dispatch({ type: 'stop' });
    state.set((s) => ({
      ...s,
      queue: Q.EMPTY_QUEUE,
      currentTime: 0,
      duration: 0,
      sponsorSegments: [],
      sleep: { kind: 'off' },
    }));
  };
  return {
    load,
    playIndex,
    stop,
    advance(): void {
      const s = state.get();
      savePosition(deps, s, true);
      if (s.sleep.kind === 'end-of-item') return stop();
      if (Q.hasNext(s.queue)) playIndex(s.queue.index + 1);
      else dispatch({ type: 'pause' });
    },
    resume(): void {
      const s = state.get();
      const item = currentItem(s);
      if (!item) return;
      // A failed item, or one restored from a previous session (generation 0), needs a fresh URL.
      const kind = s.lifecycle.phase.kind;
      if (kind === 'failed' || kind === 'idle' || s.lifecycle.generation === 0) load(item, s.currentTime);
      else dispatch({ type: 'resume' });
    },
  };
}
