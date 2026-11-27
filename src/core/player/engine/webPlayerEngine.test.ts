import { describe, expect, it, vi } from 'vitest';
import { createSidecar } from './composedSidecar';
import { createWebPlayerEngine, describeMediaError } from './webPlayerEngine';

function element(): HTMLMediaElement {
  const el = document.createElement('video');
  el.play = vi.fn(async () => undefined);
  el.pause = vi.fn();
  el.load = vi.fn();
  return el;
}

describe('webPlayerEngine', () => {
  it('plays progressive sources natively and seeks after metadata', () => {
    const el = element();
    const engine = createWebPlayerEngine({ element: el, nativeHls: () => false, mse: () => true });
    const events: string[] = [];
    engine.subscribe((e) => events.push(e.type));
    engine.load(
      { kind: 'progressive', url: 'https://m/a.m4a', mimeType: 'audio/mp4', audioOnly: true },
      { startAt: 12, rate: 1.5, autoplay: true },
    );
    expect(el.src).toBe('https://m/a.m4a#t=12');
    expect(el.playbackRate).toBe(1.5);
    Object.defineProperty(el, 'duration', { value: 100, configurable: true });
    el.dispatchEvent(new Event('loadedmetadata'));
    expect(el.currentTime).toBe(12);
    el.dispatchEvent(new Event('playing'));
    el.dispatchEvent(new Event('timeupdate'));
    el.dispatchEvent(new Event('ended'));
    el.dispatchEvent(new Event('pause'));
    el.dispatchEvent(new Event('waiting'));
    el.dispatchEvent(new Event('error'));
    expect(events).toEqual(['playing', 'time', 'ended', 'pause', 'waiting', 'error']);
    expect(engine.currentTime).toBe(12);
    expect(engine.duration).toBe(100);
  });
  it('uses hls.js when HLS is not native and MSE exists', () => {
    const el = element();
    const destroy = vi.fn();
    const attach = vi.fn(() => ({ destroy }));
    const engine = createWebPlayerEngine({ element: el, nativeHls: () => false, mse: () => true, attach });
    engine.load({ kind: 'hls', url: 'https://m/x.m3u8' }, { startAt: 3, rate: 1, autoplay: false });
    expect(attach).toHaveBeenCalledWith(el, 'https://m/x.m3u8', 3, expect.any(Function));
    const onFatal = (attach.mock.calls[0] as unknown as [unknown, unknown, unknown, (m: string) => void])[3];
    const errors: string[] = [];
    engine.subscribe((e) => {
      if (e.type === 'error') errors.push(e.message);
    });
    onFatal('networkError: manifest');
    expect(errors).toEqual(['networkError: manifest']);
    engine.stop();
    expect(destroy).toHaveBeenCalled();
    expect(el.getAttribute('src')).toBeNull();
  });
  it('hands HLS straight to Safari', () => {
    const el = element();
    const attach = vi.fn();
    const engine = createWebPlayerEngine({ element: el, nativeHls: () => true, attach });
    engine.load({ kind: 'hls', url: 'https://m/x.m3u8' }, { startAt: 0, rate: 1, autoplay: true });
    expect(attach).not.toHaveBeenCalled();
    expect(el.src).toBe('https://m/x.m3u8');
  });
  it('controls the element', async () => {
    const el = element();
    const engine = createWebPlayerEngine({ element: el });
    await engine.play();
    engine.pause();
    engine.seek(-4);
    engine.setRate(2);
    expect(el.play).toHaveBeenCalled();
    expect(el.pause).toHaveBeenCalled();
    expect(el.currentTime).toBe(0);
    expect(el.playbackRate).toBe(2);
    const off = engine.subscribe(() => undefined);
    off();
  });
  it('detects HLS support itself when not told (jsdom has neither, so the URL goes to the element)', () => {
    const el = element();
    const engine = createWebPlayerEngine({ element: el });
    engine.load({ kind: 'hls', url: 'https://m/x.m3u8' }, { startAt: 0, rate: 1, autoplay: true });
    expect(el.src).toBe('https://m/x.m3u8');
  });
});

describe('webPlayerEngine audio prefs and frames', () => {
  it('clamps volume, mutes, counts frames when the browser can', () => {
    const el = document.createElement('video');
    el.load = vi.fn();
    const engine = createWebPlayerEngine({ element: el });
    engine.setVolume(2);
    expect(el.volume).toBe(1);
    engine.setMuted(true);
    expect(el.muted).toBe(true);
    expect(engine.videoFrames()).toBe(-1);
    Object.defineProperty(el, 'getVideoPlaybackQuality', {
      value: () => ({ totalVideoFrames: 12 }),
      configurable: true,
    });
    expect(engine.videoFrames()).toBe(12);
  });
  it('starts progressive media at a fragment offset', () => {
    const el = document.createElement('video');
    el.load = vi.fn();
    const engine = createWebPlayerEngine({ element: el, nativeHls: () => false, mse: () => false });
    engine.load(
      { kind: 'progressive', url: 'https://m/a.m4a', mimeType: 'audio/mp4', audioOnly: true },
      { startAt: 12.6, rate: 1, autoplay: true },
    );
    expect(el.src).toBe('https://m/a.m4a#t=12');
    engine.load(
      { kind: 'progressive', url: 'https://m/a.m4a#x', mimeType: 'audio/mp4', audioOnly: true },
      { startAt: 0, rate: 1, autoplay: true },
    );
    expect(el.src).toBe('https://m/a.m4a#x');
  });
});

describe('webPlayerEngine composed sources', () => {
  it('plays the picture muted and the audio in the sidecar, forwarding volume and mute', () => {
    const el = document.createElement('video');
    el.load = vi.fn();
    const audio = document.createElement('audio');
    audio.load = vi.fn();
    const engine = createWebPlayerEngine({
      element: el,
      sidecar: (video) => createSidecar(video, () => audio),
    });
    engine.load(
      { kind: 'composed', url: 'https://m/v.mp4', audioUrl: 'https://m/a.m4a', mimeType: 'video/mp4' },
      { startAt: 0, rate: 1, autoplay: true },
    );
    expect(el.src).toBe('https://m/v.mp4');
    expect(el.muted).toBe(true);
    expect(audio.src).toBe('https://m/a.m4a');
    engine.setVolume(0.5);
    engine.setMuted(true);
    expect(audio.volume).toBe(0.5);
    expect(audio.muted).toBe(true);
    expect(el.muted).toBe(true);
    engine.load(
      { kind: 'progressive', url: 'https://m/a.m4a', mimeType: 'audio/mp4', audioOnly: true },
      { startAt: 0, rate: 1, autoplay: true },
    );
    expect(el.muted).toBe(false);
    expect(audio.getAttribute('src')).toBeNull();
    engine.setMuted(true);
    expect(el.muted).toBe(true);
    engine.stop();
  });
});

describe('describeMediaError', () => {
  it('names the error class and the file', () => {
    const el = document.createElement('video');
    Object.defineProperty(el, 'error', {
      value: { code: 3, message: 'Failed to decode media' },
      configurable: true,
    });
    Object.defineProperty(el, 'currentSrc', { value: 'http://h/media/audio.webm?x=1', configurable: true });
    expect(describeMediaError(el)).toBe('decode error: Failed to decode media (audio.webm)');
    const bare = document.createElement('video');
    expect(describeMediaError(bare)).toBe('media error');
  });
});
