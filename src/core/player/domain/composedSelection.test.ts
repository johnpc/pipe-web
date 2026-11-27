import { describe, expect, it } from 'vitest';
import { composedCandidates } from './composedSelection';
import { rankSources } from './streamSelection';

const audio = [{ url: 'a-mp4', bitrate: 128, mimeType: 'audio/mp4' }];
const videoOnly = [
  { url: 'v2160', quality: '2160p', mimeType: 'video/mp4', videoOnly: true },
  { url: 'v1080', quality: '1080p', mimeType: 'video/mp4', videoOnly: true },
  { url: 'v720-webm', quality: '720p', mimeType: 'video/webm', videoOnly: true },
  { url: 'v720', quality: '720p', mimeType: 'video/mp4', videoOnly: true },
];
const all = (): boolean => true;

describe('composedSelection', () => {
  it('pairs the best video-only track per family with the best audio, mp4 first', () => {
    expect(composedCandidates({ hls: null, audioStreams: audio, videoStreams: videoOnly }, all)).toEqual([
      { kind: 'composed', url: 'v720', audioUrl: 'a-mp4', mimeType: 'video/mp4' },
      { kind: 'composed', url: 'v720-webm', audioUrl: 'a-mp4', mimeType: 'video/webm' },
    ]);
  });
  it('needs a playable audio track and respects the codec verdict', () => {
    expect(composedCandidates({ hls: null, audioStreams: [], videoStreams: videoOnly }, all)).toEqual([]);
    const mp4Only = (m: string): boolean => m.includes('mp4');
    expect(
      composedCandidates({ hls: null, audioStreams: audio, videoStreams: videoOnly }, mp4Only),
    ).toHaveLength(1);
  });
  it('ranks composed after HLS and before muxed and audio in video mode', () => {
    const streams = {
      hls: 'h',
      audioStreams: audio,
      videoStreams: [
        ...videoOnly,
        { url: 'muxed360', quality: '360p', mimeType: 'video/mp4', videoOnly: false },
      ],
    };
    expect(
      rankSources({ streams, videoMode: true, canPlay: all }).map((s) => (s.kind === 'hls' ? 'hls' : s.url)),
    ).toEqual(['hls', 'v720', 'v720-webm', 'muxed360', 'a-mp4']);
  });
});
