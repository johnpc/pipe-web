// Pure queue math. The queue is an ordered list plus the index of the current
// item; every edit returns a new state and never touches playback itself.
import type { MediaItem } from '../../library/models';

export interface QueueState {
  items: MediaItem[];
  index: number;
}

export const EMPTY_QUEUE: QueueState = { items: [], index: -1 };

const indexOf = (items: MediaItem[], videoId: string): number =>
  items.findIndex((i) => i.videoId === videoId);
const without = (items: MediaItem[], videoId: string): MediaItem[] =>
  items.filter((i) => i.videoId !== videoId);
const dropAt = <T>(list: T[], at: number): T[] => list.filter((_, j) => j !== at);
const insertAt = <T>(list: T[], at: number, item: T): T[] => [...list.slice(0, at), item, ...list.slice(at)];
const inRange = (q: QueueState, i: number): boolean => i >= 0 && i < q.items.length;

export function current(q: QueueState): MediaItem | null {
  return q.items[q.index] ?? null;
}

export function replaceWith(items: MediaItem[], index = 0): QueueState {
  return items.length === 0 ? EMPTY_QUEUE : { items, index: Math.min(Math.max(index, 0), items.length - 1) };
}

const append = (q: QueueState, item: MediaItem): QueueState => ({
  items: [...q.items, item],
  index: q.index,
});

export function enqueue(q: QueueState, item: MediaItem): QueueState {
  if (indexOf(q.items, item.videoId) >= 0) return q;
  return q.index < 0 ? replaceWith([item]) : append(q, item);
}

/** Inserts right after the current item (moving it there if already queued). */
export function playNext(q: QueueState, item: MediaItem): QueueState {
  const cur = current(q);
  const rest = without(q.items, item.videoId);
  const at = cur ? indexOf(rest, cur.videoId) + 1 : 0;
  return { items: insertAt(rest, at, item), index: cur ? at - 1 : 0 };
}

/** Where the current item lands after removing `removed` from a list now `length` long. */
const indexAfterRemoval = (index: number, removed: number, length: number): number =>
  removed < index ? index - 1 : Math.min(index, length - 1);

export function removeAt(q: QueueState, i: number): QueueState {
  if (!inRange(q, i)) return q;
  const items = dropAt(q.items, i);
  if (items.length === 0) return EMPTY_QUEUE;
  return { items, index: indexAfterRemoval(q.index, i, items.length) };
}

const canMove = (q: QueueState, from: number, to: number): boolean =>
  from !== to && inRange(q, from) && inRange(q, to);

const reorder = <T>(list: T[], from: number, to: number): T[] => {
  const items = [...list];
  items.splice(to, 0, ...items.splice(from, 1));
  return items;
};

export function move(q: QueueState, from: number, to: number): QueueState {
  if (!canMove(q, from, to)) return q;
  const items = reorder(q.items, from, to);
  const cur = current(q);
  return { items, index: cur ? indexOf(items, cur.videoId) : -1 };
}

export function hasNext(q: QueueState): boolean {
  return q.index >= 0 && q.index < q.items.length - 1;
}
export function hasPrevious(q: QueueState): boolean {
  return q.index > 0;
}
export function jump(q: QueueState, index: number): QueueState {
  return inRange(q, index) ? { ...q, index } : q;
}
