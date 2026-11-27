// Which URL to hand the engine for an item, given the mode and what the
// instance offered. Pure, so every rule is a unit test.
import type { AudioStream, StreamResponse, VideoStream } from '../../api/types';

export type PlaybackSource =
  { kind: 'hls'; url: string } | { kind: 'progressive'; url: string; mimeType: string; audioOnly: boolean };

export interface SelectionInput {
  streams: Pick<StreamResponse, 'hls' | 'audioStreams' | 'videoStreams' | 'livestream'>;
  videoMode: boolean;
  /** Progressive MP4 is universally decodable; prefer it. Codec filter for the odd WebM-only instance. */
  canPlay?: (mimeType: string) => boolean;
}

const defaultCanPlay = (mime: string): boolean => /mp4|m4a|mpeg/i.test(mime);

export function bestAudio(list: AudioStream[], canPlay = defaultCanPlay): AudioStream | null {
  const playable = list.filter((a) => canPlay(a.mimeType));
  const original = playable.filter((a) => !a.audioTrackType || a.audioTrackType === 'ORIGINAL');
  const pool = original.length > 0 ? original : playable;
  return pool.reduce<AudioStream | null>(
    (best, a) => (best === null || a.bitrate > best.bitrate ? a : best),
    null,
  );
}

const qualityPx = (q: string): number => Number.parseInt(q, 10) || 0;

/** Highest muxed (audio+video) MP4 at or under 1080p. */
export function bestMuxedVideo(list: VideoStream[], canPlay = defaultCanPlay): VideoStream | null {
  return list
    .filter((v) => !v.videoOnly && canPlay(v.mimeType) && qualityPx(v.quality) <= 1080)
    .reduce<VideoStream | null>(
      (best, v) => (best === null || qualityPx(v.quality) > qualityPx(best.quality) ? v : best),
      null,
    );
}

export function selectSource({
  streams,
  videoMode,
  canPlay = defaultCanPlay,
}: SelectionInput): PlaybackSource | null {
  const hls = streams.hls ? { kind: 'hls' as const, url: streams.hls } : null;
  if (streams.livestream) return hls;
  if (!videoMode) {
    const a = bestAudio(streams.audioStreams, canPlay);
    if (a) return { kind: 'progressive', url: a.url, mimeType: a.mimeType, audioOnly: true };
    return hls;
  }
  if (hls) return hls;
  const v = bestMuxedVideo(streams.videoStreams, canPlay);
  if (v) return { kind: 'progressive', url: v.url, mimeType: v.mimeType, audioOnly: false };
  const a = bestAudio(streams.audioStreams, canPlay);
  return a ? { kind: 'progressive', url: a.url, mimeType: a.mimeType, audioOnly: true } : null;
}
