import { createKv } from '../kv/kv';
import { createStore, type Store } from '../store/store';
import { DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, type Settings } from './settings';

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
