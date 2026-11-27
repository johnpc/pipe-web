import { describe, expect, it } from 'vitest';
import { toggleSheet } from './playerUi';

describe('playerUi', () => {
  it('toggles', () => {
    expect(toggleSheet('collapsed')).toBe('expanded');
    expect(toggleSheet('expanded')).toBe('collapsed');
  });
});
