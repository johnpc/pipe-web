import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { rowProgress, whenLabel } from './rowMeta';

describe('rowMeta', () => {
  it('computes watched progress', () => {
    expect(rowProgress(undefined, 100)).toBe(0);
    expect(rowProgress({ seconds: 25, duration: 100, completed: false, updatedAt: 0 }, 100)).toBe(0.25);
    expect(rowProgress({ seconds: 99, duration: 100, completed: true, updatedAt: 0 }, 100)).toBe(1);
    expect(rowProgress({ seconds: 5, duration: 0, completed: false, updatedAt: 0 }, 0)).toBe(0);
  });
  it('labels premieres and upload dates', () => {
    expect(whenLabel(mediaItem('a', { premiereAt: Date.UTC(2099, 0, 1, 20) }))).toMatch(/^Premieres /);
    expect(whenLabel(mediaItem('b', { uploaded: null, uploadedDate: '2 weeks ago' }))).toBe('2 weeks ago');
  });
});
