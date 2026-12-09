import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNativeCaptionTrack } from './useNativeCaptionTrack';

class FakeCue {
  constructor(
    public startTime: number,
    public endTime: number,
    public text: string,
  ) {}
}

describe('useNativeCaptionTrack', () => {
  beforeEach(() => vi.stubGlobal('VTTCue', FakeCue));
  afterEach(() => vi.unstubAllGlobals());

  it('mirrors the cues and flips the track to showing inside iPhone Safari’s full screen', () => {
    const el = document.createElement('video');
    const track = { mode: 'hidden', cues: [] as FakeCue[], addCue: vi.fn(), removeCue: vi.fn() };
    track.addCue.mockImplementation((c: FakeCue) => track.cues.push(c));
    Object.assign(el, { addTextTrack: () => track });
    const cues = [{ start: 0, end: 2, text: 'hi' }];
    const { rerender } = renderHook(({ on }: { on: boolean }) => useNativeCaptionTrack(el, cues, on), {
      initialProps: { on: true },
    });
    expect(track.cues.map((c) => c.text)).toEqual(['hi']);
    expect(track.mode).toBe('hidden');
    act(() => el.dispatchEvent(new Event('webkitbeginfullscreen')));
    expect(track.mode).toBe('showing');
    act(() => el.dispatchEvent(new Event('webkitendfullscreen')));
    expect(track.mode).toBe('hidden');
    rerender({ on: false });
    expect(track.mode).toBe('disabled');
  });
});
