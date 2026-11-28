import { describe, expect, it } from 'vitest';
import type { StreamResponse } from '../../core/api/types';
import { currentChapter, detailKind, itemFromStreams, relatedItems, streamMeta } from './detailLogic';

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
  it('turns related streams into items, skipping playlists (which have no title)', () => {
    const related = [
      { url: '/watch?v=a1', title: 'A', thumbnail: 't', duration: 10, uploaderName: 'U' },
      { url: '/playlist?list=PL1', thumbnail: 't', duration: 0 } as unknown as {
        url: string;
        title: string;
        thumbnail: string;
        duration: number;
      },
    ];
    expect(relatedItems({ ...base, relatedStreams: related }).map((i) => i.videoId)).toEqual(['a1']);
    expect(relatedItems(undefined)).toEqual([]);
    expect(relatedItems(base)).toEqual([]);
  });
  it('joins whichever meta parts the instance supplied', () => {
    expect(
      streamMeta({ ...base, views: 1_200_000, likes: 45_000, uploadDate: '2026-06-27T09:00:05Z' }, 'UTC'),
    ).toBe('1.2M views · 45K likes · Jun 27, 2026');
    expect(streamMeta({ ...base, uploadDate: 'soon' })).toBe('');
    expect(streamMeta(undefined)).toBe('');
  });
});
