// Which URL to hand the engine for an item, given the mode and what the
// instance offered. Pure, so every rule is a unit test.
import type { AudioStream, StreamResponse, VideoStream } from '../../api/types';

export type PlaybackSource =
  { kind: 'hls'; url: string } | { kind: 'progressive'; url: string; mimeType: string; audioOnly: boolean };

export interface SelectionInput {
  streams: Pick<StreamResponse, 'hls' | 'audioStreams' | 'videoStreams' | 'livestream'>;
  videoMode: boolean;
  /** Can this browser decode the stream? Defaults to "MP4 family"; the app passes the element's canPlayType. */
  canPlay?: CanPlay;
}

export type CanPlay = (mimeType: string, codec?: string | null) => boolean;
type Streams = SelectionInput['streams'];

const defaultCanPlay: CanPlay = (mime) => /mp4|m4a|mpeg/i.test(mime);

const isOriginalTrack = (a: AudioStream): boolean => !a.audioTrackType || a.audioTrackType === 'ORIGINAL';
const higherBitrate = (best: AudioStream | null, a: AudioStream): AudioStream =>
  best === null || a.bitrate > best.bitrate ? a : best;

export function bestAudio(list: AudioStream[], canPlay = defaultCanPlay): AudioStream | null {
  const playable = list.filter((a) => canPlay(a.mimeType, a.codec));
  const original = playable.filter(isOriginalTrack);
  return (original.length > 0 ? original : playable).reduce<AudioStream | null>(higherBitrate, null);
}

const qualityPx = (q: string): number => Number.parseInt(q, 10) || 0;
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
});

function audioSource(streams: Streams, canPlay: CanPlay): PlaybackSource | null {
  const a = bestAudio(streams.audioStreams, canPlay);
  return a ? progressive(a, true) : null;
}

function videoSource(streams: Streams, canPlay: CanPlay): PlaybackSource | null {
  const v = bestMuxedVideo(streams.videoStreams, canPlay);
  return v ? progressive(v, false) : null;
}

const hlsSource = (streams: Streams): PlaybackSource | null =>
  streams.hls ? { kind: 'hls', url: streams.hls } : null;

export function selectSource({
  streams,
  videoMode,
  canPlay = defaultCanPlay,
}: SelectionInput): PlaybackSource | null {
  const hls = hlsSource(streams);
  if (streams.livestream) return hls;
  if (!videoMode) return audioSource(streams, canPlay) ?? hls;
  return hls ?? videoSource(streams, canPlay) ?? audioSource(streams, canPlay);
}
