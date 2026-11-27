import { describe, expect, it } from 'vitest';
import { bestAudio, bestMuxedVideo, rankSources, selectSource } from './streamSelection';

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
});
