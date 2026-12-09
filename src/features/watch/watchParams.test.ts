import { describe, expect, it } from 'vitest';
import { parseWatchParams } from './watchParams';

describe('parseWatchParams', () => {
  it('reads the id, a start time and a playlist from the YouTube watch query', () => {
    expect(parseWatchParams('?v=gar4U3n-ILY&t=1m30s&list=PL1')).toEqual({
      videoId: 'gar4U3n-ILY',
      startAt: 90,
      listId: 'PL1',
    });
    expect(parseWatchParams('?v=a')).toEqual({ videoId: 'a', startAt: null, listId: null });
    expect(parseWatchParams('?t=10&list=')).toEqual({ videoId: '', startAt: 10, listId: null });
  });
});
