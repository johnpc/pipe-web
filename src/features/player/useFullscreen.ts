import { useCallback, useEffect, useState } from 'react';

export const SURFACE_SELECTOR = '[data-testid="video-surface"]';

interface IosVideo extends HTMLMediaElement {
  webkitEnterFullscreen?: () => void;
}

export interface FullscreenApi {
  supported: boolean;
  active: boolean;
  toggle: () => void;
}

const standardSupported = (): boolean =>
  typeof document !== 'undefined' && document.fullscreenEnabled === true;

/** Desktop and Android: the whole picture surface goes full screen (our chrome stays usable). */
export function toggleSurfaceFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  else
    void document
      .querySelector<HTMLElement>(SURFACE_SELECTOR)
      ?.requestFullscreen?.()
      .catch(() => undefined);
}

/** Tracks the document's fullscreen element. */
function useFullscreenActive(): boolean {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const sync = (): void => setActive(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', sync);
    return (): void => document.removeEventListener('fullscreenchange', sync);
  }, []);
  return active;
}

/** Full screen for the video surface; iPhone Safari has only the video element's own presenter. */
export function useFullscreen(video: HTMLMediaElement): FullscreenApi {
  const el = video as IosVideo;
  const supported = standardSupported() || typeof el.webkitEnterFullscreen === 'function';
  const active = useFullscreenActive();
  const toggle = useCallback((): void => {
    if (standardSupported()) toggleSurfaceFullscreen();
    else el.webkitEnterFullscreen?.();
  }, [el]);
  return { supported, active, toggle };
}
