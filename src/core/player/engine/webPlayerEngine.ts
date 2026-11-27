// The real engine over one HTMLMediaElement: native HLS on Safari, hls.js
// where MSE exists, progressive MP4/M4A everywhere.
import { createListeners } from '../../store/listeners';
import { createLoader, type HlsDeps, type Loader } from './mediaLoader';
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

const ERROR_NAMES: Record<number, string> = {
  1: 'aborted',
  2: 'network error',
  3: 'decode error',
  4: 'source not supported',
};

/** "decode error: Failed to decode media (audio.webm)" — names the file so a CI log explains itself. */
export function describeMediaError(el: HTMLMediaElement): string {
  const code = el.error?.code ?? 0;
  const name = ERROR_NAMES[code] ?? 'media error';
  const detail = el.error?.message ? `: ${el.error.message}` : '';
  const file = el.currentSrc.split('?')[0]?.split('/').pop() ?? '';
  return `${name}${detail}${file ? ` (${file})` : ''}`;
}

/** Mirrors the element's events onto the engine's listeners. */
function forwardEvents(el: HTMLMediaElement, emit: Emit): void {
  for (const type of FORWARDED) el.addEventListener(type, () => emit({ type }));
  el.addEventListener('error', () => emit({ type: 'error', message: describeMediaError(el) }));
  const tick = (): void => emit({ type: 'time', currentTime: el.currentTime, duration: el.duration });
  el.addEventListener('timeupdate', tick);
  el.addEventListener('durationchange', tick);
}

/** Volume and mute reach the composed audio sidecar too; the picture element stays muted while composed. */
function audioControls(el: HTMLMediaElement, loader: Loader): Pick<PlayerEngine, 'setVolume' | 'setMuted'> {
  return {
    setVolume: (volume) => {
      el.volume = Math.min(1, Math.max(0, volume));
      loader.sidecar.setVolume(el.volume);
    },
    setMuted: (muted) => {
      if (!loader.sidecar.active) el.muted = muted;
      loader.sidecar.setMuted(muted);
    },
  };
}

export function createWebPlayerEngine(deps: WebEngineDeps = {}): PlayerEngine {
  const el = deps.element ?? document.createElement('video');
  prepare(el);
  const events = createListeners<EngineEvent>();
  forwardEvents(el, events.emit);
  const loader = createLoader(el, deps, events.emit);
  return {
    load: loader.load,
    stop: loader.stop,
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
    ...audioControls(el, loader),
    videoFrames: () => decodedFrames(el),
    subscribe: events.subscribe,
  };
}
