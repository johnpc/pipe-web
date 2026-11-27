// @stateMachine('Search filter')
// What kind of result the user wants: everything mixed, or only videos, channels
// or playlists. Piped's `filter` query parameter does the narrowing server-side.
export type SearchFilter = 'all' | 'videos' | 'channels' | 'playlists';

export const SEARCH_FILTERS: { id: SearchFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'videos', label: 'Videos' },
  { id: 'channels', label: 'Channels' },
  { id: 'playlists', label: 'Playlists' },
];

export const DEFAULT_FILTER: SearchFilter = 'all';

export function isSearchFilter(value: string): value is SearchFilter {
  return SEARCH_FILTERS.some((f) => f.id === value);
}

/** Copy for an empty result under a narrowed filter. */
export function emptyTitle(query: string, filter: SearchFilter): string {
  const what = filter === 'all' ? 'results' : filter;
  return `No ${what} for “${query}”`;
}
