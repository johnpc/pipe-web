import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { harness, item } from '../controller/testHarness';
import { useMediaSession } from './useMediaSession';

function FakeMetadata(this: Record<string, unknown>, init: MediaMetadataInit): void {
  Object.assign(this, init);
}

function installSession(): { setActionHandler: ReturnType<typeof vi.fn>; metadata: unknown } {
  const session = { metadata: null as unknown, playbackState: 'none', setActionHandler: vi.fn() };
  Object.defineProperty(navigator, 'mediaSession', { value: session, configurable: true });
  vi.stubGlobal('MediaMetadata', FakeMetadata);
  return session;
}

describe('useMediaSession', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'mediaSession');
    vi.unstubAllGlobals();
  });
  it('binds the controller to the browser media session for the life of the component', async () => {
    const session = installSession();
    const { controller, flush } = harness();
    const { unmount } = renderHook(() => useMediaSession(controller));
    expect(session.setActionHandler).toHaveBeenCalledWith('play', expect.any(Function));
    await act(async () => {
      controller.playNow([item('a')]);
      await flush();
    });
    expect(session.metadata).toMatchObject({ title: 'Title a', artist: 'Artist' });
    unmount();
    expect(session.setActionHandler).toHaveBeenLastCalledWith('stop', null);
  });
  it('does nothing in a browser without one', () => {
    const { controller } = harness();
    expect(() => renderHook(() => useMediaSession(controller))).not.toThrow();
  });
});
