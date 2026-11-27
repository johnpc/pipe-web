import { useMemo, type ReactNode } from 'react';
import { SettingsStoreContext } from './settingsContext';
import { createSettingsStore } from './settingsStore';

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
