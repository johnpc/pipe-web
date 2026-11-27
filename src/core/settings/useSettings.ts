import { useCallback, useContext } from 'react';
import type { Store } from '../store/store';
import { useStore } from '../store/useStore';
import { DEFAULT_SETTINGS, type Settings } from './settings';
import { SettingsStoreContext, type SettingsApi } from './settingsContext';

export function useSettingsStore(): Store<Settings> {
  const store = useContext(SettingsStoreContext);
  if (!store) throw new Error('useSettings must be used inside SettingsProvider');
  return store;
}

export function useSettings(): SettingsApi {
  const store = useSettingsStore();
  const settings = useStore(store);
  const update = useCallback(
    (patch: Partial<Settings>): void => store.set((s) => ({ ...s, ...patch })),
    [store],
  );
  const reset = useCallback((): void => store.set(DEFAULT_SETTINGS), [store]);
  return { settings, update, reset };
}
