// hls.js wiring, isolated so the engine file stays about <video> semantics.
// hls.js is ~500 kB, so it is loaded on the first HLS play on a browser that
// needs it (Safari plays HLS natively; audio mode streams progressive M4A).
import type Hls from 'hls.js';

export interface HlsHandle {
  destroy(): void;
}

type HlsCtor = typeof Hls;

export function canPlayNativeHls(el: HTMLMediaElement): boolean {
  return el.canPlayType('application/vnd.apple.mpegurl') !== '';
}

/** Media Source Extensions with the codecs hls.js needs — what Hls.isSupported() checks, without loading it. */
export function hlsSupported(): boolean {
  return (
    typeof MediaSource !== 'undefined' &&
    MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E,mp4a.40.2"')
  );
}

export function loadHls(): Promise<HlsCtor> {
  return import('hls.js').then((m) => m.default);
}

function start(
  HlsLib: HlsCtor,
  el: HTMLMediaElement,
  url: string,
  startAt: number,
  onFatal: (m: string) => void,
): Hls {
  const hls = new HlsLib({
    startPosition: startAt > 0 ? startAt : -1,
    enableWorker: true,
    lowLatencyMode: false,
  });
  hls.on(HlsLib.Events.ERROR, (_evt, data) => {
    if (data.fatal) onFatal(`${data.type}: ${data.details}`);
  });
  hls.loadSource(url);
  hls.attachMedia(el);
  return hls;
}

/** Attaches hls.js once it has loaded; `destroy` cancels a pending load or tears down the instance. */
export function attachHls(
  el: HTMLMediaElement,
  url: string,
  startAt: number,
  onFatal: (message: string) => void,
  load: () => Promise<HlsCtor> = loadHls,
): HlsHandle {
  let cancelled = false;
  let instance: Hls | null = null;
  load().then(
    (HlsLib) => {
      if (!cancelled) instance = start(HlsLib, el, url, startAt, onFatal);
    },
    () => {
      if (!cancelled) onFatal('hls.js failed to load');
    },
  );
  return {
    destroy: (): void => {
      cancelled = true;
      instance?.destroy();
    },
  };
}
