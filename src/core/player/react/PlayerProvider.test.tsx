import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../../kv/kv';
import { createLibrary } from '../../library/library';
import { LibraryProvider } from '../../library/LibraryProvider';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../../settings/settings';
import { SettingsProvider } from '../../settings/SettingsProvider';
import { harness, item, streams } from '../controller/testHarness';
import { createFakeEngine } from '../engine/fakeEngine';
import { PlayerProvider, type PlayerProviderProps } from './PlayerProvider';
import { usePlayer } from './usePlayer';

const json = (body: unknown): Response =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
const fetchMock = vi.fn(async (url: string): Promise<Response> =>
  json(url.includes('/streams/') ? streams() : []),
);

function wrapperWith(
  props: Omit<PlayerProviderProps, 'children'>,
): (p: { children: ReactNode }) => ReactNode {
  const storage = memoryStorage();
  storage.setItem(SETTINGS_KEY, JSON.stringify({ ...DEFAULT_SETTINGS, instance: 'https://i' }));
  const library = createLibrary(storage);
  return ({ children }) => (
    <SettingsProvider storage={storage}>
      <LibraryProvider library={library}>
        <PlayerProvider {...props}>{children}</PlayerProvider>
      </LibraryProvider>
    </SettingsProvider>
  );
}

describe('PlayerProvider / usePlayer', () => {
  beforeEach(() => vi.stubGlobal('fetch', fetchMock));
  afterEach(() => vi.unstubAllGlobals());

  it('builds a controller over the given engine and derives the view', async () => {
    const engine = createFakeEngine();
    const { result } = renderHook(() => usePlayer(), { wrapper: wrapperWith({ engine }) });
    expect(result.current.item).toBeNull();
    expect(result.current.phase.kind).toBe('idle');
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.controller.element).toBe(engine.element);
    act(() => result.current.controller.playNow([item('a')]));
    await waitFor(() => expect(result.current.phase.kind).toBe('buffering'));
    expect(fetchMock).toHaveBeenCalledWith('https://i/streams/a', expect.anything());
    expect(result.current.item?.videoId).toBe('a');
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.isBuffering).toBe(true);
    act(() => engine.emit({ type: 'playing' }));
    expect(result.current.isBuffering).toBe(false);
    expect(result.current.snapshot.lifecycle.phase.kind).toBe('playing');
  });
  it('uses a given controller as is', () => {
    const { controller } = harness();
    const { result } = renderHook(() => usePlayer(), { wrapper: wrapperWith({ controller }) });
    expect(result.current.controller).toBe(controller);
  });
  it('creates the web engine when none is given', () => {
    const { result } = renderHook(() => usePlayer(), { wrapper: wrapperWith({}) });
    expect(result.current.controller.element.className).toBe('pipe-media');
  });
  it('throws outside the provider', () => {
    expect(() => renderHook(() => usePlayer())).toThrow(/PlayerProvider/);
  });
});
