// @stateMachine('Thumbnail image')
// A thumbnail shows a placeholder glyph until its picture has loaded; a load
// error keeps the glyph for good (no broken-image icon, no empty box).
export type ImageState = 'loading' | 'loaded' | 'failed';
export type ImageEvent = 'load' | 'error';

export function imageReduce(state: ImageState, event: ImageEvent): ImageState {
  if (state !== 'loading') return state;
  return event === 'load' ? 'loaded' : 'failed';
}

export interface TrackedImage {
  src: string;
  state: ImageState;
}

/** The state for `src`: a source other than the tracked one starts over at loading. */
export function stateFor(img: TrackedImage, src: string): ImageState {
  return img.src === src ? img.state : 'loading';
}

/** Which of the two layers is visible: the picture once it has loaded, else the glyph. */
export function showsPicture(state: ImageState): boolean {
  return state === 'loaded';
}
