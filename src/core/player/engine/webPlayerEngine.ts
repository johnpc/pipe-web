// The real engine over one HTMLMediaElement: native HLS on Safari, hls.js
// where MSE exists, progressive MP4/M4A everywhere.
import { createListeners } from '../../store/listeners';
import { createLoader, type HlsDeps } from './mediaLoader';
import type { EngineEvent, PlayerEngine } from './PlayerEngine';

export interface WebEngineDeps extends HlsDeps {
  element?: HTMLMediaElement;
}

type Emit = (e: EngineEvent) => void;

const FORWARDED = ['playing', 'pause', 'waiting', 'ended'] as const;

function prepare(el: HTMLMediaElement): void {
  el.setAttribute('playsinline', '');
  el.className = 'pipe-media';
  el.preload = 'metadata';
}

interface FrameCounting {
  getVideoPlaybackQuality?: () => { totalVideoFrames: number };
}

/** Decoded frames via the Media Playback Quality API; −1 where unsupported. */
export function decodedFrames(el: HTMLMediaElement): number {
  const q = (el as FrameCounting).getVideoPlaybackQuality;
  return typeof q === 'function' ? q.call(el).totalVideoFrames : -1;
}

/** Mirrors the element's events onto the engine's listeners. */
function forwardEvents(el: HTMLMediaElement, emit: Emit): void {
  for (const type of FORWARDED) el.addEventListener(type, () => emit({ type }));
  el.addEventListener('error', () => emit({ type: 'error', message: el.error?.message || 'Media error' }));
  const tick = (): void => emit({ type: 'time', currentTime: el.currentTime, duration: el.duration });
  el.addEventListener('timeupdate', tick);
  el.addEventListener('durationchange', tick);
}

export function createWebPlayerEngine(deps: WebEngineDeps = {}): PlayerEngine {
  const el = deps.element ?? document.createElement('video');
  prepare(el);
  const events = createListeners<EngineEvent>();
  forwardEvents(el, events.emit);
  return {
    ...createLoader(el, deps, events.emit),
    element: el,
    get currentTime(): number {
      return el.currentTime;
    },
    get duration(): number {
      return el.duration;
    },
    play: () => el.play(),
    pause: () => el.pause(),
    seek: (seconds) => {
      el.currentTime = Math.max(0, seconds);
    },
    setRate: (rate) => {
      el.playbackRate = rate;
    },
    setVolume: (volume) => {
      el.volume = Math.min(1, Math.max(0, volume));
    },
    setMuted: (muted) => {
      el.muted = muted;
    },
    videoFrames: () => decodedFrames(el),
    subscribe: events.subscribe,
  };
}
