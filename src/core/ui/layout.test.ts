import { describe, expect, it } from 'vitest';
import { layoutFor, layoutFrom } from './layout';

describe('layout', () => {
  it('picks a layout by width', () => {
    expect(layoutFor(390)).toBe('phone');
    expect(layoutFor(768)).toBe('tablet');
    expect(layoutFor(1279)).toBe('tablet');
    expect(layoutFor(1280)).toBe('desktop');
  });
  it('maps the two media queries to one layout', () => {
    expect(layoutFrom(false, false)).toBe('phone');
    expect(layoutFrom(true, false)).toBe('tablet');
    expect(layoutFrom(true, true)).toBe('desktop');
  });
});
