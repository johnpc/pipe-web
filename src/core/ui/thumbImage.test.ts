import { describe, expect, it } from 'vitest';
import { imageReduce, showsPicture, stateFor } from './thumbImage';

describe('thumbImage', () => {
  it('loads or fails once from loading, then stays put', () => {
    expect(imageReduce('loading', 'load')).toBe('loaded');
    expect(imageReduce('loading', 'error')).toBe('failed');
    expect(imageReduce('loaded', 'error')).toBe('loaded');
    expect(imageReduce('failed', 'load')).toBe('failed');
  });
  it('starts over for a source other than the tracked one', () => {
    expect(stateFor({ src: 'a', state: 'loaded' }, 'a')).toBe('loaded');
    expect(stateFor({ src: 'a', state: 'loaded' }, 'b')).toBe('loading');
  });
  it('shows the picture only once loaded', () => {
    expect(showsPicture('loading')).toBe(false);
    expect(showsPicture('failed')).toBe(false);
    expect(showsPicture('loaded')).toBe(true);
  });
});
