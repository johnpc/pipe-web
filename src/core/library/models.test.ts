import { describe, expect, it } from 'vitest';
import { mediaItemFrom, premiereOf } from './models';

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
      premiereAt: null,
    });
  });
  it('marks live (duration -1, no date) and shorts', () => {
    expect(mediaItemFrom({ url: '/watch?v=l', title: 'L', thumbnail: '', duration: -1 }).isLive).toBe(true);
    expect(
      mediaItemFrom({ url: '/watch?v=s', title: 'S', thumbnail: '', duration: -1, isShort: true }).isLive,
    ).toBe(false);
  });
  it('tells a premiere (duration -1 with a UTC start) from a live stream', () => {
    const premiere = mediaItemFrom({
      url: '/watch?v=p',
      title: 'P',
      thumbnail: '',
      duration: -1,
      uploadedDate: '2099-01-01 20:00',
    });
    expect(premiere.isLive).toBe(false);
    expect(premiere.premiereAt).toBe(Date.UTC(2099, 0, 1, 20, 0));
    expect(premiereOf(premiere)).toBe(Date.UTC(2099, 0, 1, 20, 0));
    // A regular upload never becomes a premiere, whatever its date text.
    const upload = mediaItemFrom({
      url: '/watch?v=u',
      title: 'U',
      thumbnail: '',
      duration: 60,
      uploadedDate: '2099-01-01 20:00',
    });
    expect(upload.premiereAt).toBeNull();
    const { premiereAt, ...legacy } = upload;
    expect(premiereAt).toBeNull();
    expect(premiereOf(legacy)).toBeNull();
  });
});
