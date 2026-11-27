import { useMemo, type ReactNode } from 'react';
import { createKv } from '../kv/kv';
import { createStore, type Store } from '../store/store';
import { DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, type Settings } from './settings';
import { SettingsStoreContext } from './settingsContext';

export function createSettingsStore(storage?: Storage): Store<Settings> {
  return createStore(
    createKv<Settings>({
      key: SETTINGS_KEY,
      fallback: DEFAULT_SETTINGS,
      parse: parseSettings,
      ...(storage ? { storage } : {}),
    }),
  );
}

export function SettingsProvider({
  children,
  storage,
}: {
  children: ReactNode;
  storage?: Storage;
}): ReactNode {
  const store = useMemo(() => createSettingsStore(storage), [storage]);
  return <SettingsStoreContext.Provider value={store}>{children}</SettingsStoreContext.Provider>;
}
