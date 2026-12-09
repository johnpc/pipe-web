import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { leave, onPlaying, retire, reveal, toggle, type OverlayControls } from './overlayControls';

export interface OverlayApi {
  visible: boolean;
  /** Pointer activity over the picture. */
  activity: () => void;
  /** The pointer left the picture. */
  left: () => void;
  /** A tap on a touch screen. */
  tap: () => void;
  /** The pointer rests on the controls: keep them. */
  pin: () => void;
  unpin: () => void;
}

type Clock = () => number;
type Set = Dispatch<SetStateAction<OverlayControls>>;

/** Fires `retire` when the deadline comes (re-armed whenever it or the playing flag changes). */
function useRetireTimer(hideAt: number | null, playing: boolean, now: Clock, set: Set): void {
  useEffect(() => {
    if (hideAt === null) return;
    const t = window.setTimeout(() => set((s) => retire(s, now(), playing)), Math.max(0, hideAt - now()));
    return (): void => window.clearTimeout(t);
  }, [hideAt, playing, now, set]);
}

/** The pointer/touch handlers over the machine. */
function useHandlers(playing: boolean, now: Clock, set: Set): Omit<OverlayApi, 'visible'> {
  const activity = useCallback(() => set(reveal(now(), playing)), [now, playing, set]);
  return {
    activity,
    left: useCallback(() => set((s) => leave(s, playing)), [playing, set]),
    tap: useCallback(() => set((s) => toggle(s, now(), playing)), [now, playing, set]),
    pin: useCallback(() => set(reveal(now(), false)), [now, set]),
    unpin: activity,
  };
}

/** Playback started or paused since the last render: re-arm or drop the deadline (derived state). */
function usePlayingTransition(playing: boolean, now: Clock, set: Set): void {
  const [seen, setSeen] = useState(playing);
  if (seen !== playing) {
    setSeen(playing);
    set((s) => onPlaying(s, now(), playing));
  }
}

/** Runs the overlay-controls machine against the clock and the playing flag. */
export function useOverlayControls(playing: boolean, now: Clock = Date.now): OverlayApi {
  const [state, setState] = useState<OverlayControls>(() => reveal(now(), playing));
  usePlayingTransition(playing, now, setState);
  const shown = state.kind === 'shown';
  useRetireTimer(shown ? state.hideAt : null, playing, now, setState);
  return { visible: shown, ...useHandlers(playing, now, setState) };
}
