// @stateMachine('Scrubber')
// The seek bar is idle (shows the playhead) or dragging (shows the drag value);
// the seek happens once, on release.
export type Scrub = { kind: 'idle' } | { kind: 'dragging'; value: number };

export const SCRUB_IDLE: Scrub = { kind: 'idle' };

export function dragTo(value: number): Scrub {
  return { kind: 'dragging', value };
}

export function shownValue(s: Scrub, playhead: number): number {
  return s.kind === 'dragging' ? s.value : playhead;
}

/** Where to seek on release; null when nothing was dragged. */
export function releaseTarget(s: Scrub): number | null {
  return s.kind === 'dragging' ? s.value : null;
}
