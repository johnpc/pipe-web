// Two elements, one playhead: the <video> plays a video-only track while a hidden
// <audio> plays the audio track and follows the video's play/pause/seek/rate, with
// drift corrected on every timeupdate. This is how a browser plays YouTube's
// separate tracks without CORS (MSE) — pipe iOS composes them the same way.
import { follower } from './sidecarFollow';

export { driftNeedsCorrection, MAX_DRIFT_SECONDS } from './sidecarFollow';

export interface Sidecar {
  /** Starts following `video` with `audioUrl`; replaces any earlier track. */
  attach(audioUrl: string, volume: number, muted: boolean): void;
  release(): void;
  setVolume(volume: number): void;
  setMuted(muted: boolean): void;
  readonly active: boolean;
}

/** A fresh, hidden audio element positioned where the picture is. */
function startAudio(
  make: () => HTMLMediaElement,
  video: HTMLMediaElement,
  audioUrl: string,
  volume: number,
  muted: boolean,
): HTMLMediaElement {
  const audio = make();
  audio.preload = 'auto';
  audio.volume = volume;
  audio.muted = muted;
  audio.src = audioUrl;
  audio.currentTime = video.currentTime;
  audio.playbackRate = video.playbackRate;
  return audio;
}

function stopAudio(audio: HTMLMediaElement): void {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
}

/** Holds the one live audio element and applies changes to it. */
function audioSlot(): {
  current(): HTMLMediaElement | null;
  hold(el: HTMLMediaElement): void;
  drop(): void;
  apply(fn: (a: HTMLMediaElement) => void): void;
} {
  let el: HTMLMediaElement | null = null;
  return {
    current: () => el,
    hold: (next) => {
      el = next;
    },
    drop: () => {
      if (el) stopAudio(el);
      el = null;
    },
    apply: (fn) => {
      if (el) fn(el);
    },
  };
}

const defaultMake = (): HTMLMediaElement => document.createElement('audio');

export function createSidecar(video: HTMLMediaElement, make: () => HTMLMediaElement = defaultMake): Sidecar {
  const slot = audioSlot();
  const link = follower(video, slot.current);
  const release = (): void => {
    link.stop();
    slot.drop();
  };
  return {
    get active(): boolean {
      return slot.current() !== null;
    },
    attach(audioUrl, volume, muted): void {
      release();
      slot.hold(startAudio(make, video, audioUrl, volume, muted));
      link.start();
    },
    release,
    setVolume: (volume) => slot.apply((a) => void (a.volume = volume)),
    setMuted: (muted) => slot.apply((a) => void (a.muted = muted)),
  };
}
