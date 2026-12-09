import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { modeFor, nativeTracksSupported, setTrackMode, syncCues, trackFor } from './nativeTrack';

/** jsdom has neither VTTCue nor addTextTrack; this is the slice of the spec the mirror uses. */
class FakeCue {
  constructor(
    public startTime: number,
    public endTime: number,
    public text: string,
  ) {}
}
interface FakeTrack {
  kind: string;
  label: string;
  mode: string;
  cues: FakeCue[] | null;
  addCue: (c: FakeCue) => void;
  removeCue: (c: FakeCue) => void;
}

function fakeElement(): { el: HTMLMediaElement; tracks: FakeTrack[] } {
  const tracks: FakeTrack[] = [];
  const el = document.createElement('video');
  Object.assign(el, {
    addTextTrack: (kind: string, label: string): FakeTrack => {
      const list: FakeCue[] = [];
      const track: FakeTrack = {
        kind,
        label,
        mode: 'hidden',
        get cues(): FakeCue[] | null {
          return track.mode === 'disabled' ? null : list;
        },
        addCue: (c) => list.push(c),
        removeCue: (c) => list.splice(list.indexOf(c), 1),
      };
      tracks.push(track);
      return track;
    },
  });
  return { el, tracks };
}

describe('native caption track', () => {
  beforeEach(() => vi.stubGlobal('VTTCue', FakeCue));
  afterEach(() => vi.unstubAllGlobals());

  it('is a no-op where the browser has no VTTCue or addTextTrack', () => {
    vi.unstubAllGlobals();
    const el = document.createElement('video');
    expect(nativeTracksSupported(el)).toBe(false);
    expect(trackFor(el)).toBeNull();
    expect(() => syncCues(el, [{ start: 0, text: 'a' }])).not.toThrow();
    expect(() => setTrackMode(el, 'showing')).not.toThrow();
  });
  it('creates one captions track per element and mirrors the cues with their ends', () => {
    const { el, tracks } = fakeElement();
    syncCues(el, [
      { start: 0, end: 4, text: 'a' },
      { start: 4, text: 'b' },
      { start: 20, text: 'c' },
    ]);
    syncCues(el, [{ start: 1, end: 2, text: 'only' }]);
    expect(tracks).toHaveLength(1);
    expect(tracks[0]?.kind).toBe('captions');
    expect(tracks[0]?.cues?.map((c) => [c.startTime, c.endTime, c.text])).toEqual([[1, 2, 'only']]);
    syncCues(el, [
      { start: 0, end: 4, text: 'a' },
      { start: 4, text: 'b' },
      { start: 20, text: 'c' },
    ]);
    expect(tracks[0]?.cues?.map((c) => c.endTime)).toEqual([4, 10, 26]);
    syncCues(el, null);
    expect(tracks[0]?.cues).toEqual([]);
  });
  it('edits a disabled track through a hidden moment and restores it, and sets modes once', () => {
    const { el, tracks } = fakeElement();
    setTrackMode(el, 'disabled');
    syncCues(el, [{ start: 0, text: 'a' }]);
    expect(tracks[0]?.mode).toBe('disabled');
    setTrackMode(el, 'showing');
    expect(tracks[0]?.mode).toBe('showing');
    expect(tracks[0]?.cues).toHaveLength(1);
  });
  it('shows itself only in the element’s own full screen, and only while captions are on', () => {
    expect(modeFor(false, true)).toBe('disabled');
    expect(modeFor(true, false)).toBe('hidden');
    expect(modeFor(true, true)).toBe('showing');
  });
});
