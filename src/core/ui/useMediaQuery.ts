import { useSyncExternalStore } from 'react';
import { DESKTOP_MIN, TABLET_MIN, layoutFrom, type Layout } from './layout';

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
  return useMediaQuery(`(min-width: ${TABLET_MIN}px)`);
}
/** Desktop: a persistent Now Playing column beside the content. */
export function useIsDesktop(): boolean {
  return useMediaQuery(`(min-width: ${DESKTOP_MIN}px)`);
}
/** The one layout the shell renders (see layout.ts). */
export function useLayout(): Layout {
  return layoutFrom(useIsWide(), useIsDesktop());
}
