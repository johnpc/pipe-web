import { useCallback, useEffect, useState } from 'react';

interface PipElement extends HTMLMediaElement {
  requestPictureInPicture?: () => Promise<unknown>;
  webkitSetPresentationMode?: (mode: 'picture-in-picture' | 'inline') => void;
  webkitPresentationMode?: string;
}

export interface PipApi {
  supported: boolean;
  active: boolean;
  toggle: () => void;
}

/** Picture-in-Picture across Chrome/Edge/Firefox (standard API) and Safari (webkit presentation mode). */
export function usePictureInPicture(element: HTMLMediaElement): PipApi {
  const el = element as PipElement;
  const supported =
    typeof el.requestPictureInPicture === 'function' || typeof el.webkitSetPresentationMode === 'function';
  const [active, setActive] = useState(false);
  useEffect(() => {
    const on = (): void => setActive(true);
    const off = (): void => setActive(false);
    el.addEventListener('enterpictureinpicture', on);
    el.addEventListener('leavepictureinpicture', off);
    return (): void => {
      el.removeEventListener('enterpictureinpicture', on);
      el.removeEventListener('leavepictureinpicture', off);
    };
  }, [el]);
  const toggle = useCallback((): void => {
    if (typeof el.requestPictureInPicture === 'function') {
      if (document.pictureInPictureElement) void document.exitPictureInPicture();
      else void el.requestPictureInPicture().catch(() => undefined);
      return;
    }
    if (typeof el.webkitSetPresentationMode === 'function') {
      const next = el.webkitPresentationMode === 'picture-in-picture' ? 'inline' : 'picture-in-picture';
      el.webkitSetPresentationMode(next);
      setActive(next === 'picture-in-picture');
    }
  }, [el]);
  return { supported, active, toggle };
}
