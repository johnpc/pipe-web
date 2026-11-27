// Seek / skip / next / previous / rate / mode / sleep. Each is a thin command
// over the engine and the snapshot; queue math stays in the domain.
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import * as Q from '../domain/queue';
import { startSleep } from '../domain/sleepTimer';
import type { ControllerDeps } from './deps';
import { currentItem, type PlayerSnapshot } from './playerState';

export interface TransportActions {
  seek(seconds: number): void;
  skip(deltaSeconds: number): void;
  next(): void;
  previous(): void;
  setRate(rate: number): void;
  setVideoMode(video: boolean): void;
  setSleep(minutes: number): void;
}

export function createTransportActions(
  deps: ControllerDeps,
  state: Store<PlayerSnapshot>,
  playIndex: (index: number) => void,
  load: (item: MediaItem, startAt: number) => void,
): TransportActions {
  const seek = (seconds: number): void => {
    const t = Math.min(Math.max(0, seconds), state.get().duration || Infinity);
    deps.engine.seek(t);
    state.set((s) => ({ ...s, currentTime: t }));
  };
  return {
    seek,
    skip: (delta): void => seek(state.get().currentTime + delta),
    next(): void {
      const q = state.get().queue;
      if (Q.hasNext(q)) playIndex(q.index + 1);
    },
    previous(): void {
      const s = state.get();
      if (s.currentTime > 5 || !Q.hasPrevious(s.queue)) seek(0);
      else playIndex(s.queue.index - 1);
    },
    setRate(rate): void {
      deps.engine.setRate(rate);
      state.set((s) => ({ ...s, rate }));
    },
    setVideoMode(video): void {
      const s = state.get();
      state.set((p) => ({ ...p, videoMode: video }));
      const item = currentItem(s);
      if (item && s.lifecycle.phase.kind !== 'idle') load(item, s.currentTime);
    },
    setSleep: (minutes): void =>
      state.set((s) => ({ ...s, sleep: startSleep(minutes, (deps.now ?? Date.now)()) })),
  };
}
