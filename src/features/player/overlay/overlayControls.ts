// @stateMachine('Overlay controls')
// The controls drawn over the picture are shown (with a deadline while playing)
// or hidden. Pointer activity reveals them; while playing they retire after a
// pause in activity, unless the pointer rests on the controls or playback is paused.
export type OverlayControls = { kind: 'hidden' } | { kind: 'shown'; hideAt: number | null };

export const HIDE_AFTER_MS = 3000;

export const OVERLAY_HIDDEN: OverlayControls = { kind: 'hidden' };

/** Activity: show now; schedule the retire only while something is playing. */
export function reveal(now: number, playing: boolean): OverlayControls {
  return { kind: 'shown', hideAt: playing ? now + HIDE_AFTER_MS : null };
}

/** Playback state changed: a paused player keeps its controls; a playing one starts the clock. */
export function onPlaying(s: OverlayControls, now: number, playing: boolean): OverlayControls {
  if (s.kind === 'hidden') return s;
  return reveal(now, playing);
}

/** The deadline passed (or the pointer left): hidden only while playing. */
export function retire(s: OverlayControls, now: number, playing: boolean): OverlayControls {
  if (s.kind === 'hidden' || !playing) return s;
  return s.hideAt !== null && now >= s.hideAt ? OVERLAY_HIDDEN : s;
}

/** A tap on a touch screen flips the controls. */
export function toggle(s: OverlayControls, now: number, playing: boolean): OverlayControls {
  return s.kind === 'shown' ? OVERLAY_HIDDEN : reveal(now, playing);
}

/** The pointer left the surface: a playing picture goes clean at once; a paused one keeps its controls. */
export function leave(s: OverlayControls, playing: boolean): OverlayControls {
  return playing ? OVERLAY_HIDDEN : s;
}
