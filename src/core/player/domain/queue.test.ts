import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../library/models';
import {
  EMPTY_QUEUE,
  current,
  enqueue,
  hasNext,
  hasPrevious,
  jump,
  move,
  playNext,
  removeAt,
  replaceWith,
} from './queue';

const item = (id: string): MediaItem => ({
  videoId: id,
  title: id,
  artist: '',
  channelId: null,
  thumbnail: '',
  duration: 10,
  uploaded: null,
  uploadedDate: null,
  isLive: false,
  isShort: false,
});
const q3 = replaceWith([item('a'), item('b'), item('c')], 1);

describe('queue', () => {
  it('replaces and clamps', () => {
    expect(replaceWith([], 3)).toEqual(EMPTY_QUEUE);
    expect(replaceWith([item('a')], 9).index).toBe(0);
    expect(current(q3)?.videoId).toBe('b');
    expect(current(EMPTY_QUEUE)).toBeNull();
  });
  it('enqueues once, starting an empty queue', () => {
    expect(enqueue(EMPTY_QUEUE, item('x'))).toEqual({ items: [item('x')], index: 0 });
    expect(enqueue(q3, item('b'))).toBe(q3);
    expect(enqueue(q3, item('d')).items.map((i) => i.videoId)).toEqual(['a', 'b', 'c', 'd']);
  });
  it('play next inserts after the current item, moving an existing entry', () => {
    expect(playNext(q3, item('d')).items.map((i) => i.videoId)).toEqual(['a', 'b', 'd', 'c']);
    const moved = playNext(q3, item('a'));
    expect(moved.items.map((i) => i.videoId)).toEqual(['b', 'a', 'c']);
    expect(current(moved)?.videoId).toBe('b');
    expect(playNext(EMPTY_QUEUE, item('z'))).toEqual({ items: [item('z')], index: 0 });
  });
  it('removes keeping the current item', () => {
    expect(removeAt(q3, 0)).toEqual({ items: [item('b'), item('c')], index: 0 });
    expect(removeAt(q3, 2)).toEqual({ items: [item('a'), item('b')], index: 1 });
    expect(removeAt(q3, 1).index).toBe(1);
    expect(removeAt(q3, 7)).toBe(q3);
    expect(removeAt(replaceWith([item('a')]), 0)).toEqual(EMPTY_QUEUE);
  });
  it('moves and tracks the current index', () => {
    const m = move(q3, 0, 2);
    expect(m.items.map((i) => i.videoId)).toEqual(['b', 'c', 'a']);
    expect(m.index).toBe(0);
    expect(move(q3, 0, 0)).toBe(q3);
    expect(move(q3, 0, 9)).toBe(q3);
  });
  it('navigates', () => {
    expect(hasNext(q3)).toBe(true);
    expect(hasPrevious(q3)).toBe(true);
    expect(hasNext(jump(q3, 2))).toBe(false);
    expect(hasPrevious(jump(q3, 0))).toBe(false);
    expect(jump(q3, 5)).toBe(q3);
  });
});
