import type { ReactNode } from 'react';
import { IconButton } from '../../core/ui/Button';
import { Icon } from '../../core/ui/Icon';

export interface SearchBoxProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  suggestions: string[];
  onPick: (s: string) => void;
}

export function SearchBox({ value, onChange, onSubmit, suggestions, onPick }: SearchBoxProps): ReactNode {
  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30">
        <Icon name="search" size={18} className="text-muted" />
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search videos, channels, playlists"
          aria-label="Search"
          data-testid="search-input"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none focus-visible:outline-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value ? (
          <IconButton
            icon="close"
            label="Clear search"
            size={16}
            className="!h-8 !w-8"
            onClick={() => onChange('')}
          />
        ) : null}
      </div>
      {suggestions.length > 0 ? (
        <ul
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-line bg-surface shadow-float"
          data-testid="suggestions"
        >
          {suggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                className="w-full px-4 py-2 text-left text-sm hover:bg-surface-2"
                onClick={() => onPick(s)}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
