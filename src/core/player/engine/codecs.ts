import type { CanPlay } from '../domain/streamSelection';

/** "audio/mp4" + "mp4a.40.2" → 'audio/mp4; codecs="mp4a.40.2"' (what canPlayType answers precisely). */
export function mimeWithCodec(mimeType: string, codec?: string | null): string {
  return codec ? `${mimeType}; codecs="${codec}"` : mimeType;
}

/** The browser's own verdict, so a Linux Firefox without AAC picks the instance's Opus/WebM streams. */
export function elementCanPlay(el: HTMLMediaElement): CanPlay {
  return (mimeType, codec) => el.canPlayType(mimeWithCodec(mimeType, codec)) !== '';
}
