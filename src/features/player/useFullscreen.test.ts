import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SURFACE_SELECTOR, useFullscreen } from './useFullscreen';

afterEach(() => {
  Object.defineProperty(document, 'fullscreenEnabled', { value: undefined, configurable: true });
  Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
  document.body.innerHTML = '';
});

describe('useFullscreen', () => {
  it('uses the standard API on the video surface and tracks fullscreenchange', () => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
    const surface = document.createElement('div');
    surface.dataset['testid'] = 'video-surface';
    const request = vi.fn(async () => undefined);
    surface.requestFullscreen = request;
    document.body.appendChild(surface);
    expect(document.querySelector(SURFACE_SELECTOR)).toBe(surface);
    const { result } = renderHook(() => useFullscreen(document.createElement('video')));
    expect(result.current.supported).toBe(true);
    act(() => result.current.toggle());
    expect(request).toHaveBeenCalledTimes(1);
    Object.defineProperty(document, 'fullscreenElement', { value: surface, configurable: true });
    act(() => document.dispatchEvent(new Event('fullscreenchange')));
    expect(result.current.active).toBe(true);
    const exit = vi.fn(async () => undefined);
    document.exitFullscreen = exit;
    act(() => result.current.toggle());
    expect(exit).toHaveBeenCalledTimes(1);
  });
  it('falls back to the iPhone video presenter and reports no support otherwise', () => {
    const plain = document.createElement('video');
    expect(renderHook(() => useFullscreen(plain)).result.current.supported).toBe(false);
    const enter = vi.fn();
    const ios = Object.assign(document.createElement('video'), { webkitEnterFullscreen: enter });
    const { result } = renderHook(() => useFullscreen(ios));
    expect(result.current.supported).toBe(true);
    act(() => result.current.toggle());
    expect(enter).toHaveBeenCalledTimes(1);
  });
});
