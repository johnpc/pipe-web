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

const hasStandardPip = (el: PipElement): boolean => typeof el.requestPictureInPicture === 'function';
const hasWebkitPip = (el: PipElement): boolean => typeof el.webkitSetPresentationMode === 'function';

/** Chrome/Edge/Firefox: the document tracks the active element; events report the change. */
function toggleStandard(el: PipElement): void {
  if (document.pictureInPictureElement) void document.exitPictureInPicture();
  else void el.requestPictureInPicture?.().catch(() => undefined);
}

/** Safari: presentation mode flips synchronously and fires no standard events. */
function toggleWebkit(el: PipElement): boolean {
  const next = el.webkitPresentationMode === 'picture-in-picture' ? 'inline' : 'picture-in-picture';
  el.webkitSetPresentationMode?.(next);
  return next === 'picture-in-picture';
}

/** Tracks the standard enter/leave events on the element. */
function usePipActive(el: HTMLMediaElement): [boolean, (active: boolean) => void] {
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
  return [active, setActive];
}

/** Picture-in-Picture across Chrome/Edge/Firefox (standard API) and Safari (webkit presentation mode). */
export function usePictureInPicture(element: HTMLMediaElement): PipApi {
  const el = element as PipElement;
  const [active, setActive] = usePipActive(el);
  const toggle = useCallback((): void => {
    if (hasStandardPip(el)) toggleStandard(el);
    else if (hasWebkitPip(el)) setActive(toggleWebkit(el));
  }, [el, setActive]);
  return { supported: hasStandardPip(el) || hasWebkitPip(el), active, toggle };
}
