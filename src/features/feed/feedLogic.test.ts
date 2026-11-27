import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../core/library/models';
import { arrangeFeed, splitLive } from './feedLogic';

const m = (id: string, uploaded: number, artist = 'A', extra: Partial<MediaItem> = {}): MediaItem => ({
  videoId: id,
  title: id,
  artist,
  channelId: null,
  thumbnail: '',
  duration: 10,
  uploaded,
  uploadedDate: null,
  isLive: false,
  isShort: false,
  ...extra,
});

describe('feedLogic', () => {
  const items = [
    m('a', 1, 'Zed'),
    m('b', 3, 'Amy'),
    m('a', 1),
    m('s', 9, 'Amy', { isShort: true }),
    m('c', 2, 'Amy'),
  ];
  it('dedupes, drops shorts and sorts', () => {
    expect(arrangeFeed(items, 'newest', false, {}).map((i) => i.videoId)).toEqual(['b', 'c', 'a']);
    expect(arrangeFeed(items, 'oldest', false, {}).map((i) => i.videoId)).toEqual(['a', 'c', 'b']);
    expect(arrangeFeed(items, 'channel', false, {}).map((i) => i.videoId)).toEqual(['b', 'c', 'a']);
  });
  it('hides watched when asked', () => {
    const positions = { b: { seconds: 10, duration: 10, completed: true, updatedAt: 0 } };
    expect(arrangeFeed(items, 'newest', true, positions).map((i) => i.videoId)).toEqual(['c', 'a']);
  });
  it('splits live', () => {
    const { live, uploads } = splitLive([m('l', 1, 'A', { isLive: true }), m('u', 1)]);
    expect(live.map((i) => i.videoId)).toEqual(['l']);
    expect(uploads.map((i) => i.videoId)).toEqual(['u']);
  });
});
