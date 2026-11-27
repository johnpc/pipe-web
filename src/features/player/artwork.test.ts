import { describe, expect, it } from 'vitest';
import { INITIAL_SNAPSHOT } from '../../core/player/controller/playerState';
import { showsArtwork } from './artwork';

describe('showsArtwork', () => {
  const video = { ...INITIAL_SNAPSHOT, videoMode: true };
  it('always in audio mode; in video mode until a frame can exist', () => {
    expect(showsArtwork(INITIAL_SNAPSHOT)).toBe(true);
    expect(showsArtwork(video)).toBe(true);
    const playing = {
      ...video,
      lifecycle: { ...video.lifecycle, generation: 1, phase: { kind: 'playing' as const } },
    };
    expect(showsArtwork(playing)).toBe(false);
    expect(showsArtwork({ ...playing, lifecycle: { ...playing.lifecycle, phase: { kind: 'paused' } } })).toBe(
      false,
    );
    expect(
      showsArtwork({ ...playing, lifecycle: { ...playing.lifecycle, phase: { kind: 'resolving' } } }),
    ).toBe(true);
    expect(
      showsArtwork({
        ...playing,
        lifecycle: { ...playing.lifecycle, phase: { kind: 'failed', message: 'x' } },
      }),
    ).toBe(true);
  });
});
