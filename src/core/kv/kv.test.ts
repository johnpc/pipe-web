import { describe, expect, it, vi } from 'vitest';
import { createKv, memoryStorage, defaultStorage } from './kv';

describe('createKv', () => {
  it('returns the fallback when nothing is stored', () => {
    const kv = createKv({ key: 'k', fallback: 3, storage: memoryStorage() });
    expect(kv.get()).toBe(3);
  });
  it('round-trips values and clears', () => {
    const kv = createKv<string[]>({ key: 'k', fallback: [], storage: memoryStorage() });
    kv.set(['a']);
    expect(kv.get()).toEqual(['a']);
    kv.clear();
    expect(kv.get()).toEqual([]);
  });
  it('falls back on corrupt JSON and on a parse veto', () => {
    const storage = memoryStorage();
    storage.setItem('k', '{not json');
    expect(createKv({ key: 'k', fallback: 'd', storage }).get()).toBe('d');
    storage.setItem('k', '"x"');
    expect(createKv({ key: 'k', fallback: 'd', storage, parse: () => null }).get()).toBe('d');
    expect(createKv({ key: 'k', fallback: 'd', storage, parse: (r) => String(r) }).get()).toBe('x');
  });
  it('memory storage implements the Storage surface', () => {
    const s = memoryStorage();
    s.setItem('a', '1');
    expect(s.length).toBe(1);
    expect(s.key(0)).toBe('a');
    expect(s.key(5)).toBeNull();
    s.removeItem('a');
    s.clear();
    expect(s.getItem('a')).toBeNull();
  });
  it('defaultStorage prefers localStorage in the browser', () => {
    expect(defaultStorage()).toBe(localStorage);
  });
  it('falls back to memory when localStorage is missing or denied', () => {
    vi.stubGlobal('localStorage', undefined);
    const missing = defaultStorage();
    missing.setItem('a', '1');
    expect(missing.getItem('a')).toBe('1');
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
    });
    const denied = defaultStorage();
    denied.setItem('a', '1');
    expect(denied.getItem('a')).toBe('1');
    vi.unstubAllGlobals();
  });
});
