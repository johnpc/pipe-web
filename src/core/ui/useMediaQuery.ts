import { useSyncExternalStore } from 'react';

function subscribe(query: string): (cb: () => void) => () => void {
  return (cb) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', cb);
    return (): void => mq.removeEventListener('change', cb);
  };
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    subscribe(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Tablet and up: sidebar instead of the bottom tab bar. */
export function useIsWide(): boolean {
  return useMediaQuery('(min-width: 768px)');
}
/** Desktop: a persistent Now Playing column beside the content. */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1280px)');
}
