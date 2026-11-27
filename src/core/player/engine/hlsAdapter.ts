// hls.js wiring, isolated so the engine file stays about <video> semantics.
import Hls from 'hls.js';

export interface HlsHandle {
  destroy(): void;
}

export function canPlayNativeHls(el: HTMLMediaElement): boolean {
  return el.canPlayType('application/vnd.apple.mpegurl') !== '';
}

export function hlsSupported(): boolean {
  return Hls.isSupported();
}

export function attachHls(
  el: HTMLMediaElement,
  url: string,
  startAt: number,
  onFatal: (message: string) => void,
): HlsHandle {
  const hls = new Hls({
    startPosition: startAt > 0 ? startAt : -1,
    enableWorker: true,
    lowLatencyMode: false,
  });
  hls.on(Hls.Events.ERROR, (_evt, data) => {
    if (data.fatal) onFatal(`${data.type}: ${data.details}`);
  });
  hls.loadSource(url);
  hls.attachMedia(el);
  return { destroy: (): void => hls.destroy() };
}
