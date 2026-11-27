import { describe, expect, it } from 'vitest';
import { NAV, isActive } from './nav';

describe('nav', () => {
  it('matches the active tab', () => {
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/search', '/')).toBe(false);
    expect(isActive('/search/x', '/search')).toBe(true);
    expect(NAV.map((n) => n.label)).toEqual(['Feed', 'Search', 'Recents', 'Following', 'Saved']);
  });
});
