// The real engine over one HTMLMediaElement: native HLS on Safari, hls.js
// where MSE exists, progressive MP4/M4A everywhere.
import type { PlaybackSource } from '../domain/streamSelection';
import { attachHls, canPlayNativeHls, hlsSupported, type HlsHandle } from './hlsAdapter';
import type { EngineEvent, LoadOptions, PlayerEngine } from './PlayerEngine';

export interface WebEngineDeps {
  element?: HTMLMediaElement;
  nativeHls?: (el: HTMLMediaElement) => boolean;
  mse?: () => boolean;
  attach?: typeof attachHls;
}

export function createWebPlayerEngine(deps: WebEngineDeps = {}): PlayerEngine {
  const el = deps.element ?? document.createElement('video');
  el.setAttribute('playsinline', '');
  el.className = 'pipe-media';
  el.preload = 'metadata';
  el.crossOrigin = 'anonymous';
  const listeners = new Set<(e: EngineEvent) => void>();
  const emit = (e: EngineEvent): void => listeners.forEach((l) => l(e));
  let hls: HlsHandle | null = null;
  let pendingSeek = 0;

  const onLoaded = (): void => {
    if (pendingSeek > 0 && Number.isFinite(el.duration) && pendingSeek < el.duration)
      el.currentTime = pendingSeek;
    pendingSeek = 0;
  };
  el.addEventListener('playing', () => emit({ type: 'playing' }));
  el.addEventListener('pause', () => emit({ type: 'pause' }));
  el.addEventListener('waiting', () => emit({ type: 'waiting' }));
  el.addEventListener('ended', () => emit({ type: 'ended' }));
  el.addEventListener('loadedmetadata', onLoaded);
  el.addEventListener('error', () => emit({ type: 'error', message: el.error?.message || 'Media error' }));
  const tick = (): void => emit({ type: 'time', currentTime: el.currentTime, duration: el.duration });
  el.addEventListener('timeupdate', tick);
  el.addEventListener('durationchange', tick);

  const teardown = (): void => {
    hls?.destroy();
    hls = null;
  };

  return {
    element: el,
    get currentTime(): number {
      return el.currentTime;
    },
    get duration(): number {
      return el.duration;
    },
    load(source: PlaybackSource, { startAt, rate, autoplay }: LoadOptions): void {
      teardown();
      el.playbackRate = rate;
      el.autoplay = autoplay;
      const native = (deps.nativeHls ?? canPlayNativeHls)(el);
      if (source.kind === 'hls' && !native && (deps.mse ?? hlsSupported)()) {
        pendingSeek = 0;
        hls = (deps.attach ?? attachHls)(el, source.url, startAt, (message) =>
          emit({ type: 'error', message }),
        );
        return;
      }
      pendingSeek = startAt;
      el.src = source.url;
      el.load();
    },
    play: (): Promise<void> => el.play(),
    pause: (): void => el.pause(),
    seek(seconds: number): void {
      el.currentTime = Math.max(0, seconds);
    },
    setRate(rate: number): void {
      el.playbackRate = rate;
    },
    stop(): void {
      teardown();
      el.pause();
      el.removeAttribute('src');
      el.load();
    },
    subscribe(listener): () => void {
      listeners.add(listener);
      return (): void => {
        listeners.delete(listener);
      };
    },
  };
}
