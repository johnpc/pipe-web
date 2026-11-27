// Pure queue math. The queue is an ordered list plus the index of the current
// item; every edit returns a new state and never touches playback itself.
import type { MediaItem } from '../../library/models';

export interface QueueState {
  items: MediaItem[];
  index: number;
}

export const EMPTY_QUEUE: QueueState = { items: [], index: -1 };

export function current(q: QueueState): MediaItem | null {
  return q.items[q.index] ?? null;
}

export function replaceWith(items: MediaItem[], index = 0): QueueState {
  return items.length === 0 ? EMPTY_QUEUE : { items, index: Math.min(Math.max(index, 0), items.length - 1) };
}

export function enqueue(q: QueueState, item: MediaItem): QueueState {
  if (q.items.some((i) => i.videoId === item.videoId)) return q;
  return q.index < 0 ? { items: [item], index: 0 } : { items: [...q.items, item], index: q.index };
}

export function playNext(q: QueueState, item: MediaItem): QueueState {
  const without = q.items.filter((i) => i.videoId !== item.videoId);
  const cur = current(q);
  const at = cur ? without.findIndex((i) => i.videoId === cur.videoId) + 1 : 0;
  const items = [...without.slice(0, at), item, ...without.slice(at)];
  return { items, index: cur ? at - 1 : 0 };
}

export function removeAt(q: QueueState, i: number): QueueState {
  if (i < 0 || i >= q.items.length) return q;
  const items = q.items.filter((_, j) => j !== i);
  if (items.length === 0) return EMPTY_QUEUE;
  const index = i < q.index ? q.index - 1 : Math.min(q.index, items.length - 1);
  return { items, index };
}

export function move(q: QueueState, from: number, to: number): QueueState {
  if (from === to || from < 0 || to < 0 || from >= q.items.length || to >= q.items.length) return q;
  const items = [...q.items];
  const [moved] = items.splice(from, 1);
  if (!moved) return q;
  items.splice(to, 0, moved);
  const cur = current(q);
  return { items, index: cur ? items.findIndex((i) => i.videoId === cur.videoId) : -1 };
}

export function hasNext(q: QueueState): boolean {
  return q.index >= 0 && q.index < q.items.length - 1;
}
export function hasPrevious(q: QueueState): boolean {
  return q.index > 0;
}
export function jump(q: QueueState, index: number): QueueState {
  return index >= 0 && index < q.items.length ? { ...q, index } : q;
}
