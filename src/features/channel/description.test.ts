import { describe, expect, it } from 'vitest';
import { needsToggle, toggleDescription } from './description';

describe('description', () => {
  it('toggles between collapsed and expanded', () => {
    expect(toggleDescription('collapsed')).toBe('expanded');
    expect(toggleDescription('expanded')).toBe('collapsed');
  });
  it('offers a toggle only for text the three-line clamp would cut', () => {
    expect(needsToggle('Short and sweet.')).toBe(false);
    expect(needsToggle('a\nb\nc')).toBe(false);
    expect(needsToggle('a\nb\nc\nd')).toBe(true);
    expect(needsToggle('x'.repeat(141))).toBe(true);
  });
});
