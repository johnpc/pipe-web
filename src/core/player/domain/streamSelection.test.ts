import { describe, expect, it } from 'vitest';
import { activeAudioLanguage, bestAudio, bestMuxedVideo, rankSources, selectSource } from './streamSelection';

const audio = [
  { url: 'a-low', bitrate: 64, mimeType: 'audio/mp4' },
  { url: 'a-hi', bitrate: 128, mimeType: 'audio/mp4' },
  { url: 'a-webm', bitrate: 256, mimeType: 'audio/webm' },
  { url: 'a-dub', bitrate: 999, mimeType: 'audio/mp4', audioTrackType: 'DUBBED' },
];
const video = [
  { url: 'v720', quality: '720p', mimeType: 'video/mp4', videoOnly: false },
  { url: 'v1080o', quality: '1080p', mimeType: 'video/mp4', videoOnly: true },
  { url: 'v360', quality: '360p', mimeType: 'video/mp4', videoOnly: false },
  { url: 'v1440', quality: '1440p', mimeType: 'video/mp4', videoOnly: false },
];

describe('streamSelection', () => {
  it('picks the best original mp4 audio', () => {
    expect(bestAudio(audio)?.url).toBe('a-hi');
    expect(bestAudio([])).toBeNull();
    expect(bestAudio([{ url: 'd', bitrate: 1, mimeType: 'audio/mp4', audioTrackType: 'DUBBED' }])?.url).toBe(
      'd',
    );
  });
  it('hands mime and codec to the browser verdict', () => {
    const seen: string[] = [];
    bestAudio([{ url: 'o', bitrate: 1, mimeType: 'audio/webm', codec: 'opus' }], (m, c) => {
      seen.push(`${m}|${c ?? ''}`);
      return true;
    });
    bestMuxedVideo(
      [{ url: 'v', quality: '720p', mimeType: 'video/webm', codec: 'vp9', videoOnly: false }],
      (m, c) => {
        seen.push(`${m}|${c ?? ''}`);
        return true;
      },
    );
    expect(seen).toEqual(['audio/webm|opus', 'video/webm|vp9']);
  });
  it('picks the best muxed video at or under 1080p', () => {
    expect(bestMuxedVideo(video)?.url).toBe('v720');
    expect(bestMuxedVideo([])).toBeNull();
  });
  it('audio mode prefers progressive audio, falling back to HLS', () => {
    expect(
      selectSource({ streams: { hls: 'h', audioStreams: audio, videoStreams: video }, videoMode: false }),
    ).toEqual({
      kind: 'progressive',
      url: 'a-hi',
      mimeType: 'audio/mp4',
      audioOnly: true,
      bitrate: 128,
    });
    expect(
      selectSource({ streams: { hls: 'h', audioStreams: [], videoStreams: video }, videoMode: false }),
    ).toEqual({ kind: 'hls', url: 'h' });
  });
  it('video mode prefers HLS, then muxed mp4, then audio', () => {
    expect(
      selectSource({ streams: { hls: 'h', audioStreams: audio, videoStreams: video }, videoMode: true }),
    ).toEqual({ kind: 'hls', url: 'h' });
    // Without HLS a separate video-only track (≤720p) is composed with the audio before any muxed file.
    const withVideoOnly720 = [
      ...video,
      { url: 'v720o', quality: '720p', mimeType: 'video/mp4', videoOnly: true },
    ];
    expect(
      selectSource({
        streams: { hls: null, audioStreams: audio, videoStreams: withVideoOnly720 },
        videoMode: true,
      }),
    ).toEqual({
      kind: 'composed',
      url: 'v720o',
      audioUrl: 'a-hi',
      mimeType: 'video/mp4',
    });
    const muxedOnly = video.filter((v) => !v.videoOnly);
    expect(
      selectSource({ streams: { hls: null, audioStreams: audio, videoStreams: muxedOnly }, videoMode: true })
        ?.url,
    ).toBe('v720');
    expect(
      selectSource({ streams: { hls: null, audioStreams: audio, videoStreams: [] }, videoMode: true })?.url,
    ).toBe('a-hi');
    expect(
      selectSource({ streams: { hls: null, audioStreams: [], videoStreams: [] }, videoMode: true }),
    ).toBeNull();
  });
  it('live streams are HLS only', () => {
    expect(
      selectSource({
        streams: { hls: 'h', audioStreams: audio, videoStreams: video, livestream: true },
        videoMode: false,
      }),
    ).toEqual({ kind: 'hls', url: 'h' });
    expect(
      selectSource({
        streams: { hls: null, audioStreams: audio, videoStreams: video, livestream: true },
        videoMode: false,
      }),
    ).toBeNull();
  });
  it('ranks one candidate per container family, best first, then HLS', () => {
    const both = [
      { url: 'a-mp4', bitrate: 128, mimeType: 'audio/mp4', codec: 'mp4a.40.2' },
      { url: 'a-mp4-lo', bitrate: 64, mimeType: 'audio/mp4', codec: 'mp4a.40.2' },
      { url: 'a-webm', bitrate: 96, mimeType: 'audio/webm', codec: 'opus' },
    ];
    const ranked = rankSources({
      streams: { hls: 'h', audioStreams: both, videoStreams: [] },
      videoMode: false,
      canPlay: () => true,
    });
    expect(ranked.map((r) => r.url)).toEqual(['a-mp4', 'a-webm', 'h']);
    const videos = [
      { url: 'v-mp4', quality: '720p', mimeType: 'video/mp4', codec: 'avc1', videoOnly: false },
      { url: 'v-webm', quality: '480p', mimeType: 'video/webm', codec: 'vp9', videoOnly: false },
    ];
    const video = rankSources({
      streams: { hls: null, audioStreams: both, videoStreams: videos },
      videoMode: true,
      canPlay: () => true,
    });
    expect(video.map((r) => r.url)).toEqual(['v-mp4', 'v-webm', 'a-mp4', 'a-webm']);
    expect(
      rankSources({
        streams: { hls: null, audioStreams: [], videoStreams: [], livestream: true },
        videoMode: true,
      }),
    ).toEqual([]);
  });
  describe('audio language', () => {
    const dubbed = [
      {
        url: 'en-m4a',
        bitrate: 32,
        mimeType: 'audio/mp4',
        audioTrackLocale: 'en',
        audioTrackType: 'ORIGINAL',
      },
      {
        url: 'en-webm',
        bitrate: 48,
        mimeType: 'audio/webm',
        audioTrackLocale: 'en',
        audioTrackType: 'ORIGINAL',
      },
      { url: 'es-m4a', bitrate: 32, mimeType: 'audio/mp4', audioTrackLocale: 'es', audioTrackType: 'DUBBED' },
      {
        url: 'en-ad',
        bitrate: 999,
        mimeType: 'audio/mp4',
        audioTrackLocale: 'en',
        audioTrackType: 'DESCRIPTIVE',
      },
    ];
    const streams = { hls: null, audioStreams: dubbed, videoStreams: [] };
    const all = (): boolean => true;
    it('prefers the chosen language over bitrate and never audio description', () => {
      expect(bestAudio(dubbed, all)?.url).toBe('en-webm');
      expect(bestAudio(dubbed, all, 'es')?.url).toBe('es-m4a');
      expect(bestAudio(dubbed, all, 'fr')?.url).toBe('en-webm');
      expect(bestAudio(dubbed, all, 'original')?.url).toBe('en-webm');
    });
    it('ranks every family of the wanted language and never another language as a fallback', () => {
      const urls = (lang: string): string[] =>
        rankSources({ streams, videoMode: false, canPlay: all, audioLanguage: lang }).map((s) => s.url);
      expect(urls('en')).toEqual(['en-webm', 'en-m4a']);
      expect(urls('es')).toEqual(['es-m4a']);
      expect(urls('fr')).toEqual(['en-webm', 'en-m4a']);
      expect(
        rankSources({ streams, videoMode: false, canPlay: (m) => m.includes('mp4') }).map((s) => s.url),
      ).toEqual(['en-m4a']);
    });
    it('composes the video-only track with the chosen language', () => {
      const videoOnly = [{ url: 'v', quality: '720p', mimeType: 'video/mp4', videoOnly: true }];
      const first = rankSources({
        streams: { ...streams, videoStreams: videoOnly },
        videoMode: true,
        canPlay: all,
        audioLanguage: 'es',
      })[0];
      expect(first).toEqual({ kind: 'composed', url: 'v', audioUrl: 'es-m4a', mimeType: 'video/mp4' });
    });
    it('reports the locale that will play', () => {
      expect(activeAudioLanguage(streams, 'es', all)).toBe('es');
      expect(activeAudioLanguage(streams, 'fr', all)).toBe('en');
      expect(activeAudioLanguage({ hls: 'h', audioStreams: [], videoStreams: [] }, 'es')).toBeNull();
      expect(activeAudioLanguage({ hls: null, audioStreams: audio, videoStreams: [] }, 'es')).toBeNull();
    });
  });
});
