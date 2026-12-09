import { describe, expect, it } from 'vitest';
import { bodyShowsVideo, videoHost, type Stage } from './stage';

const onStage: Stage = { kind: 'watch', videoId: 'a' };
const none: Stage = { kind: 'none' };

describe('videoHost', () => {
  it('gives the picture to the expanded sheet on phones and tablets', () => {
    expect(videoHost('phone', 'expanded', onStage, 'a')).toBe('sheet');
    expect(videoHost('tablet', 'expanded', none, 'a')).toBe('sheet');
    expect(videoHost('desktop', 'expanded', none, 'a')).toBe('column');
  });
  it('gives it to the stage when the watch page shows the current item', () => {
    expect(videoHost('desktop', 'collapsed', onStage, 'a')).toBe('stage');
    expect(videoHost('phone', 'collapsed', onStage, 'a')).toBe('stage');
    expect(videoHost('desktop', 'collapsed', onStage, 'b')).toBe('column');
    expect(videoHost('phone', 'collapsed', onStage, 'b')).toBe('none');
    expect(videoHost('phone', 'collapsed', none, null)).toBe('none');
  });
  it('tells the player body whether to render its own surface', () => {
    expect(bodyShowsVideo('sheet')).toBe(true);
    expect(bodyShowsVideo('column')).toBe(true);
    expect(bodyShowsVideo('stage')).toBe(false);
    expect(bodyShowsVideo('none')).toBe(false);
  });
});
