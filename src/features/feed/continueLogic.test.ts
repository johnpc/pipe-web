import { describe, expect, it } from 'vitest';
import type { RecentItem } from '../../core/library/models';
import { continueListening } from './continueLogic';

const r = (id: string, isLive = false): RecentItem => ({
  videoId: id,
  title: id,
  artist: '',
  channelId: null,
  thumbnail: '',
  duration: 100,
  uploaded: null,
  uploadedDate: null,
  isLive,
  isShort: false,
  watchedAt: 1,
});
describe('continueListening', () => {
  it('keeps unfinished items with real progress', () => {
    const positions = {
      a: { seconds: 40, duration: 100, completed: false, updatedAt: 1 },
      b: { seconds: 99, duration: 100, completed: true, updatedAt: 1 },
      c: { seconds: 5, duration: 100, completed: false, updatedAt: 1 },
      l: { seconds: 50, duration: 100, completed: false, updatedAt: 1 },
    };
    expect(
      continueListening([r('a'), r('b'), r('c'), r('d'), r('l', true)], positions).map((i) => i.videoId),
    ).toEqual(['a']);
  });
});
