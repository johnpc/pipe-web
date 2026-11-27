import { describe, expect, it, vi } from 'vitest';
import { createSidecar, driftNeedsCorrection } from './composedSidecar';

function media(): HTMLMediaElement {
  const el = document.createElement('audio');
  el.play = vi.fn(async () => undefined);
  el.pause = vi.fn();
  el.load = vi.fn();
  return el;
}

describe('composedSidecar', () => {
  it('follows the video: play, pause, seek, rate, drift, end', () => {
    const video = media();
    const audio = media();
    const sidecar = createSidecar(video, () => audio);
    expect(sidecar.active).toBe(false);
    video.currentTime = 4;
    video.playbackRate = 1.5;
    sidecar.attach('https://m/a.m4a', 0.7, false);
    expect(sidecar.active).toBe(true);
    expect(audio.src).toBe('https://m/a.m4a');
    expect(audio.currentTime).toBe(4);
    expect(audio.playbackRate).toBe(1.5);
    expect(audio.volume).toBe(0.7);
    video.dispatchEvent(new Event('play'));
    expect(audio.play).toHaveBeenCalledTimes(1);
    video.dispatchEvent(new Event('pause'));
    expect(audio.pause).toHaveBeenCalledTimes(1);
    video.currentTime = 20;
    video.dispatchEvent(new Event('seeking'));
    expect(audio.currentTime).toBe(20);
    video.playbackRate = 2;
    video.dispatchEvent(new Event('ratechange'));
    expect(audio.playbackRate).toBe(2);
    audio.currentTime = 25;
    video.dispatchEvent(new Event('timeupdate'));
    expect(audio.currentTime).toBe(20);
    audio.currentTime = 20.1;
    video.dispatchEvent(new Event('timeupdate'));
    expect(audio.currentTime).toBe(20.1);
    video.dispatchEvent(new Event('waiting'));
    video.dispatchEvent(new Event('ended'));
    expect(audio.pause).toHaveBeenCalledTimes(3);
    Object.defineProperty(video, 'paused', { value: false, configurable: true });
    Object.defineProperty(audio, 'paused', { value: true, configurable: true });
    video.dispatchEvent(new Event('playing'));
    expect(audio.play).toHaveBeenCalledTimes(2);
    sidecar.setVolume(0.2);
    sidecar.setMuted(true);
    expect(audio.volume).toBe(0.2);
    expect(audio.muted).toBe(true);
  });
  it('release stops following and is idempotent', () => {
    const video = media();
    const audio = media();
    const sidecar = createSidecar(video, () => audio);
    sidecar.attach('u', 1, false);
    sidecar.release();
    sidecar.release();
    expect(sidecar.active).toBe(false);
    expect(audio.getAttribute('src')).toBeNull();
    video.dispatchEvent(new Event('play'));
    expect(audio.play).not.toHaveBeenCalled();
    sidecar.setVolume(0.5);
    expect(audio.volume).toBe(1);
  });
  it('knows when drift needs correcting', () => {
    expect(driftNeedsCorrection(10, 10.2)).toBe(false);
    expect(driftNeedsCorrection(10, 10.5)).toBe(true);
  });
});
