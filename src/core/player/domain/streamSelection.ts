// Which URL to hand the engine for an item, given the mode and what the
// instance offered. Pure, so every rule is a unit test.
import type { AudioStream, StreamResponse, VideoStream } from '../../api/types';
import { composedCandidates } from './composedSelection';

export type PlaybackSource =
  | { kind: 'hls'; url: string }
  | { kind: 'progressive'; url: string; mimeType: string; audioOnly: boolean; bitrate?: number }
  /** A video-only track and an audio track played by two synchronised elements (pipe iOS composes these too). */
  | { kind: 'composed'; url: string; audioUrl: string; mimeType: string };

export interface SelectionInput {
  streams: Pick<StreamResponse, 'hls' | 'audioStreams' | 'videoStreams' | 'livestream'>;
  videoMode: boolean;
  /** Can this browser decode the stream? Defaults to "MP4 family"; the app passes the element's canPlayType. */
  canPlay?: CanPlay;
}

export type CanPlay = (mimeType: string, codec?: string | null) => boolean;
export type Streams = SelectionInput['streams'];

const defaultCanPlay: CanPlay = (mime) => /mp4|m4a|mpeg/i.test(mime);

const isOriginalTrack = (a: AudioStream): boolean => !a.audioTrackType || a.audioTrackType === 'ORIGINAL';
const higherBitrate = (best: AudioStream | null, a: AudioStream): AudioStream =>
  best === null || a.bitrate > best.bitrate ? a : best;

export function bestAudio(list: AudioStream[], canPlay = defaultCanPlay): AudioStream | null {
  const playable = list.filter((a) => canPlay(a.mimeType, a.codec));
  const original = playable.filter(isOriginalTrack);
  return (original.length > 0 ? original : playable).reduce<AudioStream | null>(higherBitrate, null);
}

export const qualityPx = (q: string): number => Number.parseInt(q, 10) || 0;
const isMuxedHd = (v: VideoStream): boolean => !v.videoOnly && qualityPx(v.quality) <= 1080;
const higherQuality = (best: VideoStream | null, v: VideoStream): VideoStream =>
  best === null || qualityPx(v.quality) > qualityPx(best.quality) ? v : best;

/** Highest muxed (audio+video) MP4 at or under 1080p. */
export function bestMuxedVideo(list: VideoStream[], canPlay = defaultCanPlay): VideoStream | null {
  return list
    .filter((v) => isMuxedHd(v) && canPlay(v.mimeType, v.codec))
    .reduce<VideoStream | null>(higherQuality, null);
}

const progressive = (s: AudioStream | VideoStream, audioOnly: boolean): PlaybackSource => ({
  kind: 'progressive',
  url: s.url,
  mimeType: s.mimeType,
  audioOnly,
  ...('bitrate' in s ? { bitrate: s.bitrate } : {}),
});

const hlsSource = (streams: Streams): PlaybackSource | null =>
  streams.hls ? { kind: 'hls', url: streams.hls } : null;

export const familyOf = (mime: string): string => mime.split('/')[1]?.split(';')[0] ?? mime;

/** Groups playable streams by container family (mp4, webm…). */
export function byFamily<T extends { mimeType: string }>(playable: T[]): T[][] {
  const families = [...new Set(playable.map((s) => familyOf(s.mimeType)))];
  return families.map((f) => playable.filter((s) => familyOf(s.mimeType) === f));
}

export const playableAudio = (streams: Streams, canPlay: CanPlay): AudioStream[] =>
  streams.audioStreams.filter((a) => canPlay(a.mimeType, a.codec));
const playableVideo = (streams: Streams, canPlay: CanPlay): VideoStream[] =>
  streams.videoStreams.filter((v) => isMuxedHd(v) && canPlay(v.mimeType, v.codec));

/** One candidate per container family, best first — the fallbacks if the first fails to decode. */
function audioCandidates(streams: Streams, canPlay: CanPlay): PlaybackSource[] {
  const best = byFamily(playableAudio(streams, canPlay)).map((group) => bestAudio(group, canPlay));
  return compact(best.map((a) => (a ? progressive(a, true) : null))).sort(byBitrateDesc);
}

function videoCandidates(streams: Streams, canPlay: CanPlay): PlaybackSource[] {
  const best = byFamily(playableVideo(streams, canPlay)).map((group) => bestMuxedVideo(group, canPlay));
  return compact(best.map((v) => (v ? progressive(v, false) : null)));
}

const bitrateOf = (s: PlaybackSource): number => (s.kind === 'progressive' ? (s.bitrate ?? 0) : 0);
const byBitrateDesc = (a: PlaybackSource, b: PlaybackSource): number => bitrateOf(b) - bitrateOf(a);

const compact = (list: (PlaybackSource | null)[]): PlaybackSource[] =>
  list.filter((x): x is PlaybackSource => x !== null);

/**
 * Every way to play the item, best first. The engine tries them in order: a browser that
 * claims a codec but cannot decode it (Linux Firefox + AAC), or an HLS manifest without CORS
 * for hls.js (YouTube's), falls through to the next candidate.
 */
export function rankSources({
  streams,
  videoMode,
  canPlay = defaultCanPlay,
}: SelectionInput): PlaybackSource[] {
  const hls = hlsSource(streams);
  if (streams.livestream) return compact([hls]);
  if (!videoMode) return compact([...audioCandidates(streams, canPlay), hls]);
  return compact([
    hls,
    ...composedCandidates(streams, canPlay),
    ...videoCandidates(streams, canPlay),
    ...audioCandidates(streams, canPlay),
  ]);
}

export function selectSource(input: SelectionInput): PlaybackSource | null {
  return rankSources(input)[0] ?? null;
}
