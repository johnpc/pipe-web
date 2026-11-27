import { describe, expect, it } from 'vitest';
import type { StreamResponse } from '../../core/api/types';
import { currentChapter, detailKind, itemFromStreams } from './detailLogic';

const base: StreamResponse = {
  title: 'T',
  uploader: 'U',
  uploaderUrl: '/channel/UC1',
  duration: 100,
  audioStreams: [],
  videoStreams: [],
  thumbnailUrl: 'th',
};
describe('detailLogic', () => {
  it('builds an item from streams', () => {
    expect(itemFromStreams('v', { ...base, hls: 'h' })).toMatchObject({
      videoId: 'v',
      title: 'T',
      artist: 'U',
      channelId: 'UC1',
      duration: 100,
      isLive: false,
    });
    expect(itemFromStreams('v', { ...base, livestream: true })).toMatchObject({ duration: -1, isLive: true });
  });
  it('carries the premiere start only when the page is an unaired premiere', () => {
    expect(itemFromStreams('v', { ...base, hls: 'h' }).premiereAt).toBeNull();
    expect(itemFromStreams('v', { ...base, uploadDate: '2000-01-01' }).premiereAt).toBeNull();
    expect(itemFromStreams('v', { ...base, uploadDate: '2999-01-01' })).toMatchObject({
      premiereAt: Date.parse('2999-01-01'),
      isLive: false,
    });
  });
  it('finds the current chapter', () => {
    const chapters = [
      { title: 'a', start: 0 },
      { title: 'b', start: 30 },
    ];
    expect(currentChapter(chapters, 10)?.title).toBe('a');
    expect(currentChapter(chapters, 31)?.title).toBe('b');
    expect(currentChapter([], 5)).toBeNull();
  });
  it('classifies the page', () => {
    expect(detailKind({ ...base, hls: 'h' })).toBe('playable');
    expect(detailKind({ ...base, livestream: true })).toBe('live');
    expect(detailKind({ ...base, uploadDate: '2999-01-01' })).toBe('premiere');
    expect(detailKind({ ...base, uploadDate: '2000-01-01' })).toBe('unavailable');
    expect(detailKind({ ...base, uploadDate: '2000-01-02' }, Date.parse('2000-01-01'))).toBe('premiere');
    expect(detailKind({ ...base })).toBe('unavailable');
  });
});
