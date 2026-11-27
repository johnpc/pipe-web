import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { setViewportWidth } from '../../test/matchMedia';
import { useIsDesktop, useIsWide, useMediaQuery } from './useMediaQuery';

describe('useMediaQuery', () => {
  it('tracks the viewport', () => {
    setViewportWidth(500);
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));
    expect(result.current).toBe(false);
    act(() => setViewportWidth(900));
    expect(result.current).toBe(true);
    act(() => setViewportWidth(900));
    expect(result.current).toBe(true);
  });
  it('names the tablet and desktop breakpoints', () => {
    setViewportWidth(1024);
    const wide = renderHook(() => useIsWide());
    const desktop = renderHook(() => useIsDesktop());
    expect(wide.result.current).toBe(true);
    expect(desktop.result.current).toBe(false);
    act(() => setViewportWidth(1400));
    expect(desktop.result.current).toBe(true);
  });
});
