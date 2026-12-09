import { useEffect, useState } from 'react';
import type { Cue } from '../transcript/transcript';
import { modeFor, setTrackMode, syncCues } from './nativeTrack';

/** iPhone Safari's element full screen announces itself only through these two events. */
export function useNativeFullscreen(el: HTMLMediaElement): boolean {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const on = (): void => setActive(true);
    const off = (): void => setActive(false);
    el.addEventListener('webkitbeginfullscreen', on);
    el.addEventListener('webkitendfullscreen', off);
    return (): void => {
      el.removeEventListener('webkitbeginfullscreen', on);
      el.removeEventListener('webkitendfullscreen', off);
    };
  }, [el]);
  return active;
}

/** Keeps the element's native caption track in step with the cues we draw and with where the picture shows. */
export function useNativeCaptionTrack(el: HTMLMediaElement, cues: Cue[] | null, captionsOn: boolean): void {
  const nativeFullscreen = useNativeFullscreen(el);
  useEffect(() => syncCues(el, cues), [el, cues]);
  useEffect(
    () => setTrackMode(el, modeFor(captionsOn, nativeFullscreen)),
    [el, captionsOn, nativeFullscreen],
  );
}
