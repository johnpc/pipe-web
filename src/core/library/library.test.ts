import { describe, expect, it } from 'vitest';
import { memoryStorage } from '../kv/kv';
import { createLibrary, isCompleted, resumeSeconds } from './library';

describe('library', () => {
  it('creates persisted stores with safe parsing', () => {
    const storage = memoryStorage();
    storage.setItem('pipe.saved', '{"bad":1}');
    storage.setItem('pipe.positions', '[1]');
    const lib = createLibrary(storage);
    expect(lib.saved.get()).toEqual([]);
    expect(lib.positions.get()).toEqual({});
    lib.searchHistory.set(['q']);
    expect(createLibrary(storage).searchHistory.get()).toEqual(['q']);
  });
  it('knows completion and resume points', () => {
    expect(isCompleted(96, 100)).toBe(true);
    expect(isCompleted(85, 100)).toBe(true);
    expect(isCompleted(50, 100)).toBe(false);
    expect(isCompleted(5, 0)).toBe(false);
    const positions = {
      a: { seconds: 40, duration: 100, completed: false, updatedAt: 1 },
      b: { seconds: 99, duration: 100, completed: true, updatedAt: 1 },
      c: { seconds: 3, duration: 100, completed: false, updatedAt: 1 },
    };
    expect(resumeSeconds(positions, 'a')).toBe(40);
    expect(resumeSeconds(positions, 'b')).toBe(0);
    expect(resumeSeconds(positions, 'c')).toBe(0);
    expect(resumeSeconds(positions, 'zz')).toBe(0);
  });
});
