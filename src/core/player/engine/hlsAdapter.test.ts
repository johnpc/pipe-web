import { beforeEach, describe, expect, it, vi } from 'vitest';

interface FakeHls {
  config: { startPosition: number };
  on: ReturnType<typeof vi.fn>;
  loadSource: ReturnType<typeof vi.fn>;
  attachMedia: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}
const { instances } = vi.hoisted(() => ({ instances: [] as FakeHls[] }));

vi.mock('hls.js', () => {
  class Hls implements FakeHls {
    static isSupported = vi.fn(() => true);
    static Events = { ERROR: 'hlsError' };
    on = vi.fn();
    loadSource = vi.fn();
    attachMedia = vi.fn();
    destroy = vi.fn();
    constructor(public config: { startPosition: number }) {
      instances.push(this);
    }
  }
  return { default: Hls };
});

import { attachHls, canPlayNativeHls, hlsSupported } from './hlsAdapter';

type ErrorHandler = (evt: unknown, data: { fatal: boolean; type: string; details: string }) => void;
const mediaElement = (answer: string): HTMLMediaElement =>
  ({ canPlayType: () => answer }) as unknown as HTMLMediaElement;

describe('hlsAdapter', () => {
  beforeEach(() => instances.splice(0));
  it('asks the element about native HLS and hls.js about MSE', () => {
    expect(canPlayNativeHls(mediaElement('maybe'))).toBe(true);
    expect(canPlayNativeHls(mediaElement(''))).toBe(false);
    expect(hlsSupported()).toBe(true);
  });
  it('attaches at the start position and reports fatal errors only', () => {
    const el = mediaElement('');
    const onFatal = vi.fn();
    const handle = attachHls(el, 'https://m/x.m3u8', 7, onFatal);
    const hls = instances[0] as FakeHls;
    expect(hls.config.startPosition).toBe(7);
    expect(hls.loadSource).toHaveBeenCalledWith('https://m/x.m3u8');
    expect(hls.attachMedia).toHaveBeenCalledWith(el);
    const onError = hls.on.mock.calls[0]?.[1] as ErrorHandler;
    expect(hls.on.mock.calls[0]?.[0]).toBe('hlsError');
    onError(undefined, { fatal: false, type: 'mediaError', details: 'bufferStalled' });
    expect(onFatal).not.toHaveBeenCalled();
    onError(undefined, { fatal: true, type: 'networkError', details: 'manifestLoadError' });
    expect(onFatal).toHaveBeenCalledWith('networkError: manifestLoadError');
    handle.destroy();
    expect(hls.destroy).toHaveBeenCalled();
  });
  it('lets hls.js pick the start when none is wanted', () => {
    attachHls(mediaElement(''), 'u', 0, vi.fn());
    expect((instances[0] as FakeHls).config.startPosition).toBe(-1);
  });
});
