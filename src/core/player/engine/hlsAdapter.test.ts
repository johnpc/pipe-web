import { beforeEach, describe, expect, it, vi } from 'vitest';
import type Hls from 'hls.js';
import { attachHls, canPlayNativeHls, hlsSupported, loadHls } from './hlsAdapter';

interface FakeHls {
  config: { startPosition: number };
  on: ReturnType<typeof vi.fn>;
  loadSource: ReturnType<typeof vi.fn>;
  attachMedia: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}
const instances: FakeHls[] = [];
class FakeLib implements FakeHls {
  static Events = { ERROR: 'hlsError' };
  on = vi.fn();
  loadSource = vi.fn();
  attachMedia = vi.fn();
  destroy = vi.fn();
  constructor(public config: { startPosition: number }) {
    instances.push(this);
  }
}
const lib = (): Promise<typeof Hls> => Promise.resolve(FakeLib as unknown as typeof Hls);
type ErrorHandler = (evt: unknown, data: { fatal: boolean; type: string; details: string }) => void;
const mediaElement = (answer: string): HTMLMediaElement =>
  ({ canPlayType: () => answer }) as unknown as HTMLMediaElement;
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('hlsAdapter', () => {
  beforeEach(() => instances.splice(0));
  it('asks the element about native HLS and MediaSource about MSE', () => {
    expect(canPlayNativeHls(mediaElement('maybe'))).toBe(true);
    expect(canPlayNativeHls(mediaElement(''))).toBe(false);
    expect(hlsSupported()).toBe(false); // jsdom has no MediaSource
    vi.stubGlobal('MediaSource', { isTypeSupported: () => true });
    expect(hlsSupported()).toBe(true);
    vi.unstubAllGlobals();
  });
  it('attaches at the start position once loaded and reports fatal errors only', async () => {
    const el = mediaElement('');
    const onFatal = vi.fn();
    const handle = attachHls(el, 'https://m/x.m3u8', 7, onFatal, lib);
    expect(instances).toHaveLength(0);
    await tick();
    const hls = instances[0] as FakeHls;
    expect(hls.config.startPosition).toBe(7);
    expect(hls.loadSource).toHaveBeenCalledWith('https://m/x.m3u8');
    expect(hls.attachMedia).toHaveBeenCalledWith(el);
    expect(hls.on.mock.calls[0]?.[0]).toBe('hlsError');
    const onError = hls.on.mock.calls[0]?.[1] as ErrorHandler;
    onError(undefined, { fatal: false, type: 'mediaError', details: 'bufferStalled' });
    expect(onFatal).not.toHaveBeenCalled();
    onError(undefined, { fatal: true, type: 'networkError', details: 'manifestLoadError' });
    expect(onFatal).toHaveBeenCalledWith('networkError: manifestLoadError');
    handle.destroy();
    expect(hls.destroy).toHaveBeenCalled();
  });
  it('lets hls.js pick the start when none is wanted', async () => {
    attachHls(mediaElement(''), 'u', 0, vi.fn(), lib);
    await tick();
    expect((instances[0] as FakeHls).config.startPosition).toBe(-1);
  });
  it('a destroy before the module arrives cancels the attach; a failed load is fatal', async () => {
    const handle = attachHls(mediaElement(''), 'u', 0, vi.fn(), lib);
    handle.destroy();
    await tick();
    expect(instances).toHaveLength(0);
    const onFatal = vi.fn();
    attachHls(mediaElement(''), 'u', 0, onFatal, () => Promise.reject(new Error('offline')));
    await tick();
    expect(onFatal).toHaveBeenCalledWith('hls.js failed to load');
    const cancelled = attachHls(mediaElement(''), 'u', 0, onFatal, () =>
      Promise.reject(new Error('offline')),
    );
    cancelled.destroy();
    await tick();
    expect(onFatal).toHaveBeenCalledTimes(1);
  });
  it('loadHls resolves the real module', async () => {
    const HlsLib = await loadHls();
    expect(typeof HlsLib.isSupported).toBe('function');
  });
});
