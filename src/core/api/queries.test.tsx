import { QueryClient, QueryClientProvider, type UseQueryResult } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../kv/kv';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../settings/settings';
import { SettingsProvider } from '../settings/SettingsProvider';
import { PRIMARY_ROUTE, instanceRoute } from './instanceRoute';
import * as q from './queries';

const BODY = { items: [] };
const answer = async (): Promise<Response> =>
  new Response(JSON.stringify(BODY), { status: 200, headers: { 'content-type': 'application/json' } });
const fetchMock = vi.fn<(input: string) => Promise<Response>>(answer);

function wrapperFor(instance: string, fallbackInstance = ''): (props: { children: ReactNode }) => ReactNode {
  const storage = memoryStorage();
  storage.setItem(SETTINGS_KEY, JSON.stringify({ ...DEFAULT_SETTINGS, instance, fallbackInstance }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }) => (
    <QueryClientProvider client={client}>
      <SettingsProvider storage={storage}>{children}</SettingsProvider>
    </QueryClientProvider>
  );
}

const configured = (): ReturnType<typeof wrapperFor> => wrapperFor('https://i');

type IdHook = (id: string | null) => UseQueryResult<unknown>;
const byId: [string, IdHook, string][] = [
  ['useStreams', q.useStreams, '/streams/x'],
  ['useChannel', q.useChannel, '/channel/x'],
  ['useChannelTab', q.useChannelTab, '/channels/tabs?data=x'],
  ['useChannelPlaylists', q.useChannelPlaylists, '/channels/tabs?data=x'],
  ['usePlaylist', q.usePlaylist, '/playlists/x'],
  ['useComments', q.useComments, '/comments/x'],
];

describe('queries', () => {
  beforeEach(() => vi.stubGlobal('fetch', fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    fetchMock.mockImplementation(answer);
  });

  it.each(byId)(
    '%s fetches from the configured instance and is disabled without an id',
    async (_n, hook, path) => {
      const { result } = renderHook(() => hook('x'), { wrapper: configured() });
      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(fetchMock).toHaveBeenCalledWith(`https://i${path}`, expect.anything());
      expect(result.current.data).toEqual(BODY);
      const idle = renderHook(() => hook(null), { wrapper: configured() });
      expect(idle.result.current.fetchStatus).toBe('idle');
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it('useTrending uses the settings region', async () => {
    const { result } = renderHook(() => q.useTrending(), { wrapper: configured() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock).toHaveBeenCalledWith('https://i/trending?region=US', expect.anything());
  });

  it('useSearch runs for a non-blank query only', async () => {
    const { result } = renderHook(() => q.useSearch('cats'), { wrapper: configured() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock).toHaveBeenCalledWith('https://i/search?q=cats&filter=all', expect.anything());
    const blank = renderHook(() => q.useSearch('   '), { wrapper: configured() });
    expect(blank.result.current.fetchStatus).toBe('idle');
  });

  it('useSuggestions waits for two characters', async () => {
    const short = renderHook(() => q.useSuggestions('a'), { wrapper: configured() });
    expect(short.result.current.fetchStatus).toBe('idle');
    const { result } = renderHook(() => q.useSuggestions('ab'), { wrapper: configured() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock).toHaveBeenCalledWith('https://i/suggestions?query=ab', expect.anything());
  });

  it('every read stays idle until an instance is chosen', () => {
    const wrapper = wrapperFor('');
    expect(renderHook(() => q.useInstance(), { wrapper }).result.current).toBe('');
    expect(renderHook(() => q.useTrending(), { wrapper }).result.current.fetchStatus).toBe('idle');
    expect(renderHook(() => q.useSearch('x'), { wrapper }).result.current.fetchStatus).toBe('idle');
    expect(renderHook(() => q.useStreams('x'), { wrapper }).result.current.fetchStatus).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reads through the fallback instance when the primary is unreachable', async () => {
    instanceRoute.set(PRIMARY_ROUTE);
    fetchMock.mockImplementation(async (input: string): Promise<Response> => {
      if (input.startsWith('https://dead')) throw new TypeError('Failed to fetch');
      return new Response(JSON.stringify(BODY), { status: 200 });
    });
    const wrapper = wrapperFor('https://dead', 'https://alive');
    const { result } = renderHook(() => q.useSearch('cats'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      'https://dead/search?q=cats&filter=all',
      'https://alive/search?q=cats&filter=all',
    ]);
    expect(instanceRoute.get().kind).toBe('fallback');
    expect(renderHook(() => q.useInstances(), { wrapper }).result.current).toEqual({
      primary: 'https://dead',
      fallback: 'https://alive',
    });
    instanceRoute.set(PRIMARY_ROUTE);
  });
});
