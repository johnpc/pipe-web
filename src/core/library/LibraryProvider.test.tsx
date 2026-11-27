import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { memoryStorage } from '../kv/kv';
import { createLibrary } from './library';
import { useLibrary } from './libraryContext';
import { LibraryProvider } from './LibraryProvider';

describe('LibraryProvider', () => {
  it('provides a default library once per mount', () => {
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <LibraryProvider>{children}</LibraryProvider>
    );
    const { result, rerender } = renderHook(() => useLibrary(), { wrapper });
    const first = result.current;
    expect(first.recents.get()).toEqual([]);
    rerender();
    expect(result.current).toBe(first);
  });
  it('hands out a given library unchanged', () => {
    const library = createLibrary(memoryStorage());
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <LibraryProvider library={library}>{children}</LibraryProvider>
    );
    expect(renderHook(() => useLibrary(), { wrapper }).result.current).toBe(library);
  });
  it('throws outside the provider', () => {
    expect(() => renderHook(() => useLibrary())).toThrow(/LibraryProvider/);
  });
});
