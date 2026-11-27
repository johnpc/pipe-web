// How the hidden audio element follows the picture: one rule per video event.

/** Audio more than this far from the picture is snapped back to it. */
export const MAX_DRIFT_SECONDS = 0.3;

export function driftNeedsCorrection(videoTime: number, audioTime: number): boolean {
  return Math.abs(videoTime - audioTime) > MAX_DRIFT_SECONDS;
}

interface Follow {
  type: string;
  run: (audio: HTMLMediaElement, video: HTMLMediaElement) => void;
}

const FOLLOWS: Follow[] = [
  { type: 'play', run: (a) => void a.play().catch(() => undefined) },
  { type: 'playing', run: (a, v) => void (a.paused && !v.paused && a.play().catch(() => undefined)) },
  { type: 'pause', run: (a) => a.pause() },
  { type: 'ended', run: (a) => a.pause() },
  { type: 'seeking', run: (a, v) => void (a.currentTime = v.currentTime) },
  { type: 'ratechange', run: (a, v) => void (a.playbackRate = v.playbackRate) },
  { type: 'waiting', run: (a) => a.pause() },
  {
    type: 'timeupdate',
    run: (a, v) => {
      if (driftNeedsCorrection(v.currentTime, a.currentTime)) a.currentTime = v.currentTime;
    },
  },
];

/** Wires the follow handlers to `video`; `current()` is the audio to drive (or null once released). */
export function follower(
  video: HTMLMediaElement,
  current: () => HTMLMediaElement | null,
): { start(): void; stop(): void } {
  const handlers = FOLLOWS.map((f) => ({
    type: f.type,
    fn: (): void => {
      const audio = current();
      if (audio) f.run(audio, video);
    },
  }));
  return {
    start: () => handlers.forEach((h) => video.addEventListener(h.type, h.fn)),
    stop: () => handlers.forEach((h) => video.removeEventListener(h.type, h.fn)),
  };
}
