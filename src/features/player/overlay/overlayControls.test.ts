import { describe, expect, it } from 'vitest';
import { HIDE_AFTER_MS, OVERLAY_HIDDEN, leave, onPlaying, retire, reveal, toggle } from './overlayControls';

describe('overlay controls', () => {
  it('reveals with a deadline only while playing', () => {
    expect(reveal(1000, true)).toEqual({ kind: 'shown', hideAt: 1000 + HIDE_AFTER_MS });
    expect(reveal(1000, false)).toEqual({ kind: 'shown', hideAt: null });
  });
  it('retires once the deadline has passed, never while paused', () => {
    const shown = reveal(1000, true);
    expect(retire(shown, 1000 + HIDE_AFTER_MS - 1, true)).toBe(shown);
    expect(retire(shown, 1000 + HIDE_AFTER_MS, true)).toEqual(OVERLAY_HIDDEN);
    expect(retire(shown, 99_999, false)).toBe(shown);
    expect(retire(reveal(0, false), 99_999, true)).toEqual({ kind: 'shown', hideAt: null });
    expect(retire(OVERLAY_HIDDEN, 5, true)).toEqual(OVERLAY_HIDDEN);
  });
  it('re-arms the clock when playback starts and drops it when playback pauses', () => {
    expect(onPlaying(reveal(0, false), 500, true)).toEqual({ kind: 'shown', hideAt: 500 + HIDE_AFTER_MS });
    expect(onPlaying(reveal(0, true), 500, false)).toEqual({ kind: 'shown', hideAt: null });
    expect(onPlaying(OVERLAY_HIDDEN, 500, true)).toEqual(OVERLAY_HIDDEN);
  });
  it('hides at once when the pointer leaves a playing picture', () => {
    expect(leave(reveal(0, true), true)).toEqual(OVERLAY_HIDDEN);
    expect(leave(reveal(0, false), false)).toEqual(reveal(0, false));
  });
  it('a tap flips the controls', () => {
    expect(toggle(OVERLAY_HIDDEN, 10, true)).toEqual(reveal(10, true));
    expect(toggle(reveal(0, true), 10, true)).toEqual(OVERLAY_HIDDEN);
  });
});
