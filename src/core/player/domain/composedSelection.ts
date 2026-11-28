// YouTube offers most videos only as separate video-only and audio tracks; a browser
// plays them as two synchronised elements (pipe iOS composes them with AVFoundation).
import type { VideoStream } from '../../api/types';
import { ENGLISH } from './audioLanguage';
import {
  bestAudio,
  bestMuxedVideo,
  byFamily,
  familyOf,
  playableAudio,
  qualityPx,
  type CanPlay,
  type PlaybackSource,
  type Streams,
} from './streamSelection';

/** Raw progressive tracks have no adaptive bitrate; 720p keeps composed playback smooth on ordinary links. */
export const COMPOSED_MAX_PX = 720;
const isVideoOnlyHd = (v: VideoStream): boolean =>
  v.videoOnly === true && qualityPx(v.quality) <= COMPOSED_MAX_PX;

/** Best video-only track of one container family, as a `composed` source over `audioUrl`. */
function composedFor(group: VideoStream[], audioUrl: string, canPlay: CanPlay): PlaybackSource | null {
  const asMuxed = group.map((v) => ({ ...v, videoOnly: false }));
  const best = bestMuxedVideo(asMuxed, canPlay);
  return best ? { kind: 'composed', url: best.url, audioUrl, mimeType: best.mimeType } : null;
}

/** mp4 families first: Safari cannot decode VP9/WebM everywhere. */
const mp4First = (a: VideoStream[], b: VideoStream[]): number =>
  Number(familyOf(b[0]?.mimeType ?? '') === 'mp4') - Number(familyOf(a[0]?.mimeType ?? '') === 'mp4');

/** One composed candidate per video container family, best first; none without a playable audio track. */
export function composedCandidates(streams: Streams, canPlay: CanPlay, language = ENGLISH): PlaybackSource[] {
  const audio = bestAudio(playableAudio(streams, canPlay), canPlay, language);
  if (!audio) return [];
  const videoOnly = streams.videoStreams.filter((v) => isVideoOnlyHd(v) && canPlay(v.mimeType, v.codec));
  const groups = byFamily(videoOnly).sort(mp4First);
  return groups.map((g) => composedFor(g, audio.url, canPlay)).filter((c): c is PlaybackSource => c !== null);
}
