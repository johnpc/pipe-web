// Mirrors our caption cues into a native TextTrack on the picture element, so the one
// presenter we do not draw into — iPhone Safari's element full screen — still shows them.
import type { Cue } from '../transcript/transcript';
import { cueEnd } from './captions';

export type TrackMode = 'disabled' | 'hidden' | 'showing';

const tracks = new WeakMap<HTMLMediaElement, TextTrack>();

/** Native tracks need the browser's VTTCue and addTextTrack; jsdom and old engines lack them. */
export function nativeTracksSupported(el: HTMLMediaElement): boolean {
  return typeof VTTCue === 'function' && typeof el.addTextTrack === 'function';
}

/** The one track we own on this element, created on first use (a TextTrack cannot be removed). */
export function trackFor(el: HTMLMediaElement): TextTrack | null {
  if (!nativeTracksSupported(el)) return null;
  const existing = tracks.get(el);
  if (existing) return existing;
  const track = el.addTextTrack('captions', 'Captions', '');
  tracks.set(el, track);
  return track;
}

function clear(track: TextTrack): void {
  const list = track.cues;
  if (!list) return;
  for (const cue of Array.from(list)) track.removeCue(cue);
}

/** Replaces the track's cues with `cues` (null empties it); ends come from the same rule the overlay uses. */
export function syncCues(el: HTMLMediaElement, cues: Cue[] | null): void {
  const track = trackFor(el);
  if (!track) return;
  const wasDisabled = track.mode === 'disabled';
  if (wasDisabled) track.mode = 'hidden'; // a disabled track has no cue list to edit
  clear(track);
  (cues ?? []).forEach((c, i) => track.addCue(new VTTCue(c.start, cueEnd(cues ?? [], i), c.text)));
  if (wasDisabled) track.mode = 'disabled';
}

export function setTrackMode(el: HTMLMediaElement, mode: TrackMode): void {
  const track = trackFor(el);
  if (track && track.mode !== mode) track.mode = mode;
}

/**
 * What the native track should do: nothing while captions are off; stay hidden while our overlay
 * draws the line (no double captions); show itself only in the element's own full screen.
 */
export function modeFor(captionsOn: boolean, nativeFullscreen: boolean): TrackMode {
  if (!captionsOn) return 'disabled';
  return nativeFullscreen ? 'showing' : 'hidden';
}
