// Queue edits exposed to the UI. Pure queue math from the domain; the only
// side effect is starting playback when an edit makes an item current.
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import * as Q from '../domain/queue';
import { currentItem, type PlayerSnapshot } from './playerState';

export interface QueueActions {
  /** Replace the queue with `items` and start at `index`. */
  playNow(items: MediaItem[], index?: number): void;
  enqueue(item: MediaItem): void;
  playNext(item: MediaItem): void;
  removeAt(index: number): void;
  move(from: number, to: number): void;
  jumpTo(index: number): void;
  seekBy(delta: number, seek: (t: number) => void): void;
}

export function createQueueActions(
  state: Store<PlayerSnapshot>,
  playIndex: (index: number) => void,
  load: (item: MediaItem) => void,
): QueueActions {
  const edit = (fn: (q: Q.QueueState) => Q.QueueState): void =>
    state.set((s) => ({ ...s, queue: fn(s.queue) }));
  return {
    playNow(items, index = 0): void {
      edit(() => Q.replaceWith(items, index));
      const item = currentItem(state.get());
      if (item) load(item);
    },
    enqueue(item): void {
      const wasEmpty = state.get().queue.index < 0;
      edit((q) => Q.enqueue(q, item));
      if (wasEmpty) load(item);
    },
    playNext(item): void {
      const wasEmpty = state.get().queue.index < 0;
      edit((q) => Q.playNext(q, item));
      if (wasEmpty) load(item);
    },
    removeAt(index): void {
      const before = state.get().queue;
      edit((q) => Q.removeAt(q, index));
      if (index === before.index) {
        const item = currentItem(state.get());
        if (item) load(item);
      }
    },
    move: (from, to): void => edit((q) => Q.move(q, from, to)),
    jumpTo: (index): void => playIndex(index),
    seekBy(delta, seek): void {
      seek(state.get().currentTime + delta);
    },
  };
}
