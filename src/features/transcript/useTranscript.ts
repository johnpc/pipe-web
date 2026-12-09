// Loads the best caption track's TTML (pipe's TranscriptStore.load): a video with
// no usable track, a fetch that fails and an empty document all read as `none`.
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { Subtitle } from '../../core/api/types';
import { bestTrack, parseTtml, type Cue } from './transcript';

export type TranscriptState = { kind: 'none' } | { kind: 'loading' } | { kind: 'loaded'; cues: Cue[] };

/** Downloads a caption track and parses it. Piped proxies and our fixture server send CORS headers. */
export async function fetchCues(url: string, signal?: AbortSignal): Promise<Cue[]> {
  const res = await fetch(url, { signal: signal ?? null });
  if (!res.ok) throw new Error(`The caption track answered ${res.status}`);
  return parseTtml(await res.text());
}

/** One caption track's cues, cached for good (the transcript tab and the overlay captions share it). */
export function useCues(url: string | null): UseQueryResult<Cue[]> {
  return useQuery({
    queryKey: ['transcript', url],
    queryFn: ({ signal }) => fetchCues(url ?? '', signal),
    enabled: url !== null,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useTranscript(
  subtitles: Subtitle[] | null | undefined,
  preferredLanguage = 'en',
): TranscriptState {
  const url = bestTrack(subtitles, preferredLanguage)?.url ?? null;
  const query = useCues(url);
  if (url === null || query.isError || query.data?.length === 0) return { kind: 'none' };
  if (query.data === undefined) return { kind: 'loading' };
  return { kind: 'loaded', cues: query.data };
}
