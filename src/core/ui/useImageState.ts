import { useState } from 'react';
import { imageReduce, stateFor, type ImageEvent, type ImageState, type TrackedImage } from './thumbImage';

export interface ImageHandlers {
  state: ImageState;
  onLoad: () => void;
  onError: () => void;
  /** Ref callback: an image the browser already has (cache) counts as loaded at mount. */
  attach: (el: HTMLImageElement | null) => void;
}

export const isComplete = (el: HTMLImageElement | null): boolean =>
  el !== null && el.complete && el.naturalWidth > 0;

/** Tracks one <img>'s load state; a new `src` starts over at `loading` without an effect. */
export function useImageState(src: string): ImageHandlers {
  const [img, setImg] = useState<TrackedImage>({ src, state: 'loading' });
  const state = stateFor(img, src);
  const on =
    (event: ImageEvent): (() => void) =>
    () =>
      setImg({ src, state: imageReduce(state, event) });
  const onLoad = on('load');
  return {
    state,
    onLoad,
    onError: on('error'),
    attach: (el) => {
      if (state === 'loading' && isComplete(el)) onLoad();
    },
  };
}
