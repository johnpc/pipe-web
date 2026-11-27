import { describe, expect, it } from 'vitest';
import { SEARCH_FILTERS, emptyTitle, isSearchFilter } from './searchFilter';

describe('searchFilter', () => {
  it('lists the four filters with All first', () => {
    expect(SEARCH_FILTERS.map((f) => f.id)).toEqual(['all', 'videos', 'channels', 'playlists']);
    expect(isSearchFilter('channels')).toBe(true);
    expect(isSearchFilter('music')).toBe(false);
  });
  it('words the empty state per filter', () => {
    expect(emptyTitle('x', 'all')).toBe('No results for “x”');
    expect(emptyTitle('x', 'channels')).toBe('No channels for “x”');
  });
});
