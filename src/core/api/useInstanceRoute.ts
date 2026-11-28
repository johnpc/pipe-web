import { useSyncExternalStore } from 'react';
import { instanceRoute, prefersFallback } from './instanceRoute';

/** Read outside render so the clock is consulted only when the route store changes. */
const readUsingFallback = (): boolean => prefersFallback(instanceRoute.get(), Date.now());

/** Whether requests currently go to the fallback instance first (the sticky route's hold is in force). */
export function useUsingFallback(): boolean {
  return useSyncExternalStore(instanceRoute.subscribe, readUsingFallback, readUsingFallback);
}
