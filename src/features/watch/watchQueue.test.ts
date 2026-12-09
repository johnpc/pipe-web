import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { fixtures } from '../../test/pipedFetch';
import { queueFor, startsPlayback } from './watchQueue';

describe('queueFor', () => {
  it('queues the playlist around the video when it belongs to it', () => {
    const q = queueFor(mediaItem('6Zy5VLcEbZc'), fixtures.playlist);
    expect(q.items.map((i) => i.videoId)).toEqual(['gar4U3n-ILY', '6Zy5VLcEbZc', 'zRtGL0-5rg4']);
    expect(q.index).toBe(1);
  });
  it('falls back to the video alone', () => {
    const item = mediaItem('x');
    expect(queueFor(item, fixtures.playlist)).toEqual({ items: [item], index: 0 });
    expect(queueFor(item, undefined)).toEqual({ items: [item], index: 0 });
  });
});

describe('startsPlayback', () => {
  it('is true for playable and live videos only', () => {
    expect(startsPlayback('playable')).toBe(true);
    expect(startsPlayback('live')).toBe(true);
    expect(startsPlayback('premiere')).toBe(false);
    expect(startsPlayback('unavailable')).toBe(false);
  });
});
