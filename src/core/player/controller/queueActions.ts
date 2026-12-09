// Queue edits exposed to the UI. Pure queue math from the domain; the only
// side effect is starting playback when an edit makes an item current.
import type { MediaItem } from '../../library/models';
import type { Store } from '../../store/store';
import * as Q from '../domain/queue';
import { currentItem, type PlayerSnapshot } from './playerState';

export interface PlayNowOptions {
  /** Start the item at this position (a `t=` deep link) instead of its resume position. */
  startAt?: number;
  /** Switch the player's mode before loading (a watch page always shows the picture). */
  videoMode?: boolean;
}

export interface QueueActions {
  /** Replace the queue with `items` and start at `index`. */
  playNow(items: MediaItem[], index?: number, options?: PlayNowOptions): void;
  enqueue(item: MediaItem): void;
  playNext(item: MediaItem): void;
  removeAt(index: number): void;
  move(from: number, to: number): void;
  jumpTo(index: number): void;
  seekBy(delta: number, seek: (t: number) => void): void;
}

interface QueueCtx {
  state: Store<PlayerSnapshot>;
  load: (item: MediaItem, startAt?: number) => void;
}

const edit = (state: Store<PlayerSnapshot>, fn: (q: Q.QueueState) => Q.QueueState): void =>
  state.set((s) => ({ ...s, queue: fn(s.queue) }));

function loadCurrent(ctx: QueueCtx): void {
  const item = currentItem(ctx.state.get());
  if (item) ctx.load(item);
}

function playNow(ctx: QueueCtx, items: MediaItem[], index = 0, options: PlayNowOptions = {}): void {
  edit(ctx.state, () => Q.replaceWith(items, index));
  if (options.videoMode !== undefined)
    ctx.state.set((s) => ({ ...s, videoMode: options.videoMode === true }));
  const item = currentItem(ctx.state.get());
  if (item) ctx.load(item, options.startAt ?? 0);
}

/** enqueue / playNext: an insert starts playback only when the queue was empty. */
function insert(
  ctx: QueueCtx,
  item: MediaItem,
  op: (q: Q.QueueState, item: MediaItem) => Q.QueueState,
): void {
  const wasEmpty = ctx.state.get().queue.index < 0;
  edit(ctx.state, (q) => op(q, item));
  if (wasEmpty) ctx.load(item);
}

/** Removing the current item moves on to whatever takes its slot. */
function removeAt(ctx: QueueCtx, index: number): void {
  const wasCurrent = index === ctx.state.get().queue.index;
  edit(ctx.state, (q) => Q.removeAt(q, index));
  if (wasCurrent) loadCurrent(ctx);
}

export function createQueueActions(
  state: Store<PlayerSnapshot>,
  playIndex: (index: number) => void,
  load: (item: MediaItem, startAt?: number) => void,
): QueueActions {
  const ctx: QueueCtx = { state, load };
  return {
    playNow: (items, index, options) => playNow(ctx, items, index, options),
    enqueue: (item) => insert(ctx, item, Q.enqueue),
    playNext: (item) => insert(ctx, item, Q.playNext),
    removeAt: (index) => removeAt(ctx, index),
    move: (from, to) => edit(state, (q) => Q.move(q, from, to)),
    jumpTo: playIndex,
    seekBy: (delta, seek) => seek(state.get().currentTime + delta),
  };
}
