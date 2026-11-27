import { createContext } from 'react';
import type { Store } from '../store/store';
import type { Settings } from './settings';

export interface SettingsApi {
  settings: Settings;
  update(patch: Partial<Settings>): void;
  reset(): void;
}

/** The settings store itself; `useSettings` reads it reactively, the player reads it lazily. */
export const SettingsStoreContext = createContext<Store<Settings> | null>(null);
