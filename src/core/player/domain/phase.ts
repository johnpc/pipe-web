// The one observable playback phase (pipe's PlaybackPhase) and its derived copy.
export type PlaybackPhase =
  | { kind: 'idle' }
  | { kind: 'resolving' }
  | { kind: 'loading' }
  | { kind: 'buffering' }
  | { kind: 'playing' }
  | { kind: 'paused' }
  | { kind: 'failed'; message: string };

/** True while the user intends playback (pipe's `isPlaying`), even if nothing is audible yet. */
export function intendsToPlay(p: PlaybackPhase): boolean {
  return p.kind === 'resolving' || p.kind === 'loading' || p.kind === 'buffering' || p.kind === 'playing';
}

/** The engine is driving playback: loading, buffering or audible (not idle, paused, failed or still resolving). */
export function isActive(p: PlaybackPhase): boolean {
  return p.kind === 'playing' || p.kind === 'buffering' || p.kind === 'loading';
}

export function statusText(p: PlaybackPhase): string | null {
  if (p.kind === 'resolving' || p.kind === 'loading') return 'Loading…';
  if (p.kind === 'buffering') return 'Buffering…';
  if (p.kind === 'failed') return "Couldn't play. Tap play to retry.";
  return null;
}
