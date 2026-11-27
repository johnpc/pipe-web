import type { ReactNode } from 'react';
import { SEARCH_FILTERS, type SearchFilter } from './searchFilter';

/** All · Videos · Channels · Playlists — a segmented control under the search box. */
export function SearchFilters({
  value,
  onChange,
}: {
  value: SearchFilter;
  onChange: (f: SearchFilter) => void;
}): ReactNode {
  return (
    <div
      role="group"
      aria-label="Search in"
      className="flex gap-1 rounded-full bg-surface-2 p-1"
      data-testid="search-filters"
    >
      {SEARCH_FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          aria-pressed={f.id === value}
          className={`min-h-9 flex-1 rounded-full px-3 text-sm transition-colors ${f.id === value ? 'bg-surface font-medium shadow' : 'text-muted hover:text-fg'}`}
          onClick={() => onChange(f.id)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
