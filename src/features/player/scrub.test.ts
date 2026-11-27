import { describe, expect, it } from 'vitest';
import { SCRUB_IDLE, dragTo, releaseTarget, shownValue } from './scrub';

describe('scrub', () => {
  it('shows the playhead when idle and the drag value while dragging', () => {
    expect(shownValue(SCRUB_IDLE, 12)).toBe(12);
    expect(shownValue(dragTo(4), 12)).toBe(4);
  });
  it('seeks only after a drag', () => {
    expect(releaseTarget(SCRUB_IDLE)).toBeNull();
    expect(releaseTarget(dragTo(4))).toBe(4);
  });
});
