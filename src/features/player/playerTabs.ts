// @stateMachine('Player tab')
// Which section of the full player is showing (pipe's PlayerTabsView): exactly one
// of a fixed list is selected, Queue by default. A click selects; arrow keys move
// to a neighbour and wrap, Home/End jump, as the ARIA tabs pattern asks.
export type PlayerTab = 'queue' | 'upNext' | 'chapters' | 'info' | 'comments' | 'transcript';

export const PLAYER_TABS: readonly { id: PlayerTab; label: string }[] = [
  { id: 'queue', label: 'Queue' },
  { id: 'upNext', label: 'Up Next' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'info', label: 'Info' },
  { id: 'comments', label: 'Comments' },
  { id: 'transcript', label: 'Transcript' },
];

export const DEFAULT_TAB: PlayerTab = 'queue';

/** The tab `step` places away from `current`, wrapping at both ends. */
export function neighbourTab(current: PlayerTab, step: 1 | -1): PlayerTab {
  const n = PLAYER_TABS.length;
  const i = PLAYER_TABS.findIndex((t) => t.id === current);
  return PLAYER_TABS[(i + step + n) % n]?.id ?? DEFAULT_TAB;
}

/** Keyboard navigation on the strip: arrows move, Home/End jump; any other key is not ours (null). */
export function tabForKey(current: PlayerTab, key: string): PlayerTab | null {
  switch (key) {
    case 'ArrowRight':
      return neighbourTab(current, 1);
    case 'ArrowLeft':
      return neighbourTab(current, -1);
    case 'Home':
      return DEFAULT_TAB;
    case 'End':
      return PLAYER_TABS[PLAYER_TABS.length - 1]?.id ?? DEFAULT_TAB;
    default:
      return null;
  }
}
