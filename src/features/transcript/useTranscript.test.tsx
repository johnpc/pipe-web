import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { Subtitle } from '../../core/api/types';
import { CAPTION_TRACKS, jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { createTestQueryClient } from '../../test/render';
import { fetchCues, useTranscript } from './useTranscript';

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <QueryClientProvider client={createTestQueryClient()}>{children}</QueryClientProvider>;
}

describe('useTranscript', () => {
  it('is none without a track, and never fetches', () => {
    const fetchStub = stubPipedFetch();
    const { result } = renderHook(() => useTranscript(null), { wrapper });
    expect(result.current).toEqual({ kind: 'none' });
    expect(fetchStub).not.toHaveBeenCalled();
  });
  it('loads the preferred human track and parses its cues', async () => {
    stubPipedFetch();
    const { result } = renderHook(() => useTranscript(CAPTION_TRACKS), { wrapper });
    expect(result.current).toEqual({ kind: 'loading' });
    await waitFor(() => expect(result.current.kind).toBe('loaded'));
    expect(result.current.kind === 'loaded' && result.current.cues.map((c) => c.start)).toEqual([
      0, 4, 9, 15, 22,
    ]);
  });
  it('reads a failed download as none', async () => {
    stubPipedFetch(() => jsonResponse({ error: 'gone' }, 404));
    const track: Subtitle = { url: 'https://piped.fixture.test/media/missing.ttml', code: 'en' };
    const { result } = renderHook(() => useTranscript([track]), { wrapper });
    await waitFor(() => expect(result.current).toEqual({ kind: 'none' }));
  });
});

describe('fetchCues', () => {
  it('throws on a non-2xx answer', async () => {
    stubPipedFetch(() => jsonResponse({ error: 'gone' }, 503));
    await expect(fetchCues('https://piped.fixture.test/x.ttml')).rejects.toThrow('503');
  });
});
