import { describe, expect, it } from 'vitest';
import { describeCategory, skipTarget } from './sponsorSkip';

const segs = [
  { category: 'sponsor', segment: [5, 9] as [number, number] },
  { category: 'intro', segment: [20, 20.5] as [number, number] },
];
describe('sponsorSkip', () => {
  it('jumps to the end of the segment the playhead is inside', () => {
    expect(skipTarget(segs, 6)).toEqual({ to: 9, category: 'sponsor' });
    expect(skipTarget(segs, 8.9)).toBeNull();
    expect(skipTarget(segs, 4.9)).toBeNull();
    expect(skipTarget(segs, 20.1)).toBeNull();
  });
  it('names categories', () => {
    expect(describeCategory('selfpromo')).toBe('self-promotion');
    expect(describeCategory('odd')).toBe('odd');
  });
});
