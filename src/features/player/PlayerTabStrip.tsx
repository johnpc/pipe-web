import type { KeyboardEvent, ReactNode } from 'react';
import { PLAYER_TABS, tabForKey, type PlayerTab } from './playerTabs';

/** The pill strip above the player's sections: real tabs, arrow keys move between them. */
export function PlayerTabStrip({
  value,
  onChange,
}: {
  value: PlayerTab;
  onChange: (tab: PlayerTab) => void;
}): ReactNode {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const next = tabForKey(value, e.key);
    if (next === null) return;
    e.preventDefault();
    onChange(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Player sections"
      data-testid="player-tabs"
      className="flex gap-1 overflow-x-auto rounded-full bg-surface-2 p-1 [scrollbar-width:none]"
      onKeyDown={onKeyDown}
    >
      {PLAYER_TABS.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`player-tab-${t.id}`}
            data-tab={t.id}
            aria-selected={selected}
            aria-controls="player-tabpanel"
            tabIndex={selected ? 0 : -1}
            className={`min-h-9 shrink-0 rounded-full px-3 text-sm whitespace-nowrap transition-colors ${selected ? 'bg-surface font-medium shadow' : 'text-muted hover:text-fg'}`}
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
