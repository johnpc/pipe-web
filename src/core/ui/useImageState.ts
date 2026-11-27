import { useState } from 'react';
import { imageReduce, stateFor, type ImageEvent, type ImageState, type TrackedImage } from './thumbImage';

export interface ImageHandlers {
  state: ImageState;
  onLoad: () => void;
  onError: () => void;
}

/** Tracks one <img>'s load state; a new `src` starts over at `loading` without an effect. */
export function useImageState(src: string): ImageHandlers {
  const [img, setImg] = useState<TrackedImage>({ src, state: 'loading' });
  const state = stateFor(img, src);
  const on =
    (event: ImageEvent): (() => void) =>
    () =>
      setImg({ src, state: imageReduce(state, event) });
  return { state, onLoad: on('load'), onError: on('error') };
}
