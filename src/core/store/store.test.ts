import { describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { createKv, memoryStorage } from '../kv/kv';
import { createStore, memoryStore } from './store';
import { useStore } from './useStore';

describe('store', () => {
  it('persists and notifies', () => {
    const storage = memoryStorage();
    const store = createStore(createKv<number>({ key: 'n', fallback: 0, storage }));
    const spy = vi.fn();
    const off = store.subscribe(spy);
    store.set(2);
    store.set((p) => p + 1);
    expect(store.get()).toBe(3);
    expect(storage.getItem('n')).toBe('3');
    expect(spy).toHaveBeenCalledTimes(2);
    off();
    store.set(4);
    expect(spy).toHaveBeenCalledTimes(2);
  });
  it('memoryStore and useStore re-render on change', () => {
    const store = memoryStore('a');
    const { result } = renderHook(() => useStore(store));
    expect(result.current).toBe('a');
    act(() => store.set('b'));
    expect(result.current).toBe('b');
  });
});
