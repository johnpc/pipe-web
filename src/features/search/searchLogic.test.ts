import { describe, expect, it } from 'vitest';
import { recordSearch, splitResults, trendingChips } from './searchLogic';

describe('searchLogic', () => {
  it('builds channel chips from trending uploaders without duplicates', () => {
    const chips = trendingChips(
      [
        {
          url: '/watch?v=1',
          title: 'a',
          thumbnail: '',
          duration: 1,
          uploaderName: 'A',
          uploaderUrl: '/channel/UCA',
        },
        {
          url: '/watch?v=2',
          title: 'b',
          thumbnail: '',
          duration: 1,
          uploaderName: 'A',
          uploaderUrl: '/channel/UCA',
        },
        { url: '/watch?v=3', title: 'c', thumbnail: '', duration: 1, uploaderName: 'B', uploaderUrl: null },
        {
          url: '/watch?v=4',
          title: 'd',
          thumbnail: '',
          duration: 1,
          uploaderName: 'C',
          uploaderUrl: '/channel/UCC',
        },
      ],
      1,
    );
    expect(chips).toEqual([{ id: 'UCA', name: 'A' }]);
    expect(
      trendingChips([{ url: '/watch?v=3', title: 'c', thumbnail: '', duration: 1, uploaderName: 'B' }]),
    ).toEqual([{ id: null, name: 'B' }]);
  });
  it('records history case-insensitively, newest first', () => {
    expect(recordSearch(['Cats', 'dogs'], 'cats')).toEqual(['cats', 'dogs']);
    expect(recordSearch(['a'], '  ')).toEqual(['a']);
  });
  it('splits results by kind and drops malformed streams', () => {
    const split = splitResults([
      { type: 'stream', url: '/watch?v=1', title: 'T', thumbnail: '', duration: 1 },
      {
        type: 'stream',
        url: '/watch?v=2',
        title: undefined as unknown as string,
        thumbnail: '',
        duration: 1,
      },
      { type: 'channel', url: '/channel/UC', name: 'C', thumbnail: '' },
      { type: 'playlist', url: '/playlist?list=PL', name: 'P', thumbnail: '' },
    ]);
    expect(split.streams).toHaveLength(1);
    expect(split.channels).toHaveLength(1);
    expect(split.playlists).toHaveLength(1);
  });
});
