import { describe, expect, it } from 'vitest';
import { mediaItemFrom } from './models';

describe('mediaItemFrom', () => {
  it('maps a Piped row', () => {
    expect(
      mediaItemFrom({
        url: '/watch?v=a1',
        title: 'T',
        thumbnail: 'th',
        duration: 60,
        uploaderName: 'U',
        uploaderUrl: '/channel/UC1',
        uploaded: 5,
      }),
    ).toEqual({
      videoId: 'a1',
      title: 'T',
      artist: 'U',
      channelId: 'UC1',
      thumbnail: 'th',
      duration: 60,
      uploaded: 5,
      uploadedDate: null,
      isLive: false,
      isShort: false,
    });
  });
  it('marks live (duration -1) and shorts', () => {
    expect(mediaItemFrom({ url: '/watch?v=l', title: 'L', thumbnail: '', duration: -1 }).isLive).toBe(true);
    expect(
      mediaItemFrom({ url: '/watch?v=s', title: 'S', thumbnail: '', duration: -1, isShort: true }).isLive,
    ).toBe(false);
  });
});
