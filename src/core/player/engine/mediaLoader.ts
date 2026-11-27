// Loading a source into the element: progressive URLs go straight to `src`;
// HLS goes through hls.js unless the browser plays it natively (Safari).
import type { PlaybackSource } from '../domain/streamSelection';
import { attachHls, canPlayNativeHls, hlsSupported, type HlsHandle } from './hlsAdapter';
import type { EngineEvent, LoadOptions, PlayerEngine } from './PlayerEngine';

export interface HlsDeps {
  nativeHls?: (el: HTMLMediaElement) => boolean;
  mse?: () => boolean;
  attach?: typeof attachHls;
}

interface LoaderCtx {
  el: HTMLMediaElement;
  deps: HlsDeps;
  emit: (e: EngineEvent) => void;
  startFrom: (seconds: number) => void;
  slot: HlsSlot;
}

interface HlsSlot {
  hold(handle: HlsHandle): void;
  release(): void;
}

/** Returns a setter for the start position, applied once the metadata says it is reachable. */
function seekAfterMetadata(el: HTMLMediaElement): (seconds: number) => void {
  let pending = 0;
  el.addEventListener('loadedmetadata', () => {
    if (pending > 0 && Number.isFinite(el.duration) && pending < el.duration) el.currentTime = pending;
    pending = 0;
  });
  return (seconds) => {
    pending = seconds;
  };
}

/** Holds at most one hls.js instance. */
function hlsSlot(): HlsSlot {
  let handle: HlsHandle | null = null;
  return {
    hold: (next) => {
      handle = next;
    },
    release: () => {
      handle?.destroy();
      handle = null;
    },
  };
}

const needsHlsJs = (el: HTMLMediaElement, deps: HlsDeps): boolean =>
  !(deps.nativeHls ?? canPlayNativeHls)(el) && (deps.mse ?? hlsSupported)();

/** A media fragment (#t=) starts progressive playback at the offset without a post-metadata seek race. */
export function withStart(url: string, startAt: number): string {
  if (startAt <= 0) return url;
  return `${url.split('#')[0]}#t=${Math.floor(startAt)}`;
}

function progressive(ctx: LoaderCtx, url: string, startAt: number): void {
  ctx.startFrom(startAt);
  ctx.el.src = withStart(url, startAt);
  ctx.el.load();
}

function viaHlsJs(ctx: LoaderCtx, url: string, startAt: number): void {
  ctx.startFrom(0);
  const onFatal = (message: string): void => ctx.emit({ type: 'error', message });
  ctx.slot.hold((ctx.deps.attach ?? attachHls)(ctx.el, url, startAt, onFatal));
}

function load(ctx: LoaderCtx, source: PlaybackSource, { startAt, rate, autoplay }: LoadOptions): void {
  ctx.slot.release();
  ctx.el.playbackRate = rate;
  ctx.el.autoplay = autoplay;
  const strategy = source.kind === 'hls' && needsHlsJs(ctx.el, ctx.deps) ? viaHlsJs : progressive;
  strategy(ctx, source.url, startAt);
}

function stop(ctx: LoaderCtx): void {
  ctx.slot.release();
  ctx.el.pause();
  ctx.el.removeAttribute('src');
  ctx.el.load();
}

export function createLoader(
  el: HTMLMediaElement,
  deps: HlsDeps,
  emit: (e: EngineEvent) => void,
): Pick<PlayerEngine, 'load' | 'stop'> {
  const ctx: LoaderCtx = { el, deps, emit, startFrom: seekAfterMetadata(el), slot: hlsSlot() };
  return { load: (source, options) => load(ctx, source, options), stop: () => stop(ctx) };
}
