import { useSyncExternalStore } from 'react';
import { currentItem } from '../player/controller/playerState';
import { usePlayerController } from '../player/react/playerContext';

/**
 * The id of the item playing now, or null. Selects a primitive from the player
 * store so a list of rows re-renders when the item changes — not on every time tick.
 */
export function useNowPlayingId(): string | null {
  const { state } = usePlayerController();
  const read = (): string | null => currentItem(state.get())?.videoId ?? null;
  return useSyncExternalStore(state.subscribe, read, read);
}
