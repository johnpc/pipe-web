import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePictureInPicture } from './usePictureInPicture';

interface PipVideo extends HTMLVideoElement {
  webkitSetPresentationMode?: (mode: string) => void;
  webkitPresentationMode?: string;
}

const pipWindow = (): Promise<PictureInPictureWindow> => Promise.resolve({} as PictureInPictureWindow);

function video(extra: Partial<PipVideo> = {}): PipVideo {
  return Object.assign(document.createElement('video') as PipVideo, extra);
}

afterEach(() => {
  Object.defineProperty(document, 'pictureInPictureElement', { configurable: true, value: null });
});

describe('usePictureInPicture', () => {
  it('is unsupported on a bare element and toggling does nothing', () => {
    const { result } = renderHook(() => usePictureInPicture(video()));
    expect(result.current.supported).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.active).toBe(false);
  });
  it('uses the standard API and follows enter/leave events', async () => {
    const request = vi.fn(pipWindow);
    const el = video({ requestPictureInPicture: request });
    const { result } = renderHook(() => usePictureInPicture(el));
    expect(result.current.supported).toBe(true);
    act(() => result.current.toggle());
    expect(request).toHaveBeenCalledTimes(1);
    act(() => {
      el.dispatchEvent(new Event('enterpictureinpicture'));
    });
    expect(result.current.active).toBe(true);
    const exit = vi.fn(async () => undefined);
    Object.defineProperty(document, 'pictureInPictureElement', { configurable: true, value: el });
    Object.defineProperty(document, 'exitPictureInPicture', { configurable: true, value: exit });
    act(() => result.current.toggle());
    expect(exit).toHaveBeenCalledTimes(1);
    act(() => {
      el.dispatchEvent(new Event('leavepictureinpicture'));
    });
    expect(result.current.active).toBe(false);
    const rejected = vi.fn((): Promise<PictureInPictureWindow> => Promise.reject(new Error('denied')));
    Object.defineProperty(document, 'pictureInPictureElement', { configurable: true, value: null });
    el.requestPictureInPicture = rejected;
    act(() => result.current.toggle());
    await act(async () => Promise.resolve());
    expect(rejected).toHaveBeenCalled();
  });
  it('falls back to the webkit presentation mode on Safari', () => {
    const set = vi.fn((mode: string) => {
      el.webkitPresentationMode = mode;
    });
    const el = video({ webkitSetPresentationMode: set, webkitPresentationMode: 'inline' });
    const { result } = renderHook(() => usePictureInPicture(el));
    expect(result.current.supported).toBe(true);
    act(() => result.current.toggle());
    expect(set).toHaveBeenCalledWith('picture-in-picture');
    expect(result.current.active).toBe(true);
    act(() => result.current.toggle());
    expect(set).toHaveBeenLastCalledWith('inline');
    expect(result.current.active).toBe(false);
  });
});
