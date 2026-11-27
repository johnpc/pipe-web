import { describe, expect, it, vi } from 'vitest';
import { harness, item } from '../controller/testHarness';
import { applySnapshot, bindMediaSession, handlers, type SessionLike } from './mediaSessionBinding';

function fakeSession(): SessionLike & {
  handlers: Map<string, MediaSessionActionHandler | null>;
  positions: MediaPositionState[];
} {
  const handlers = new Map<string, MediaSessionActionHandler | null>();
  const positions: MediaPositionState[] = [];
  return {
    metadata: null,
    playbackState: 'none',
    handlers,
    positions,
    setActionHandler: (a, h) => {
      if (a === 'stop') throw new Error('unsupported');
      handlers.set(a, h);
    },
    setPositionState: (s) => {
      if (s) positions.push(s);
    },
  };
}
const meta = (init: MediaMetadataInit): MediaMetadata => init as MediaMetadata;

describe('mediaSessionBinding', () => {
  it('mirrors the snapshot into metadata and playback state', async () => {
    const { controller, engine, flush } = harness();
    const session = fakeSession();
    const off = bindMediaSession(controller, session, meta);
    expect(session.playbackState).toBe('none');
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 3, duration: 30 });
    expect(session.metadata).toMatchObject({ title: 'Title a', artist: 'Artist' });
    expect(session.playbackState).toBe('playing');
    expect(session.positions.at(-1)).toEqual({ duration: 30, position: 3, playbackRate: 1 });
    controller.pause();
    expect(session.playbackState).toBe('paused');
    off();
    controller.resume();
    expect(session.playbackState).toBe('paused');
  });
  it('routes every action to the controller', async () => {
    const { controller, engine, flush } = harness();
    const session = fakeSession();
    bindMediaSession(controller, session, meta);
    controller.playNow([item('a'), item('b')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    const call = (a: string, d: Partial<MediaSessionActionDetails> = {}): void =>
      session.handlers.get(a)?.({ action: a as MediaSessionAction, ...d });
    call('seekforward');
    expect(controller.state.get().currentTime).toBe(20);
    call('seekbackward', { seekOffset: 5 });
    expect(controller.state.get().currentTime).toBe(15);
    call('seekto', { seekTime: 2 });
    expect(controller.state.get().currentTime).toBe(2);
    call('seekto', {});
    call('pause');
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    call('play');
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    call('nexttrack');
    await flush();
    expect(controller.state.get().queue.index).toBe(1);
    call('previoustrack');
    await flush();
    expect(controller.state.get().queue.index).toBe(0);
    expect(session.handlers.has('stop')).toBe(false);
    controller.stop();
    expect(session.metadata).toBeNull();
  });
  it('skips positions it cannot express and works without setPositionState', () => {
    const { controller } = harness();
    const bare: SessionLike = { metadata: null, playbackState: 'none', setActionHandler: vi.fn() };
    applySnapshot(
      bare,
      { ...controller.state.get(), queue: { items: [item('a')], index: 0 }, duration: 0 },
      meta,
    );
    expect(bare.metadata).toMatchObject({ title: 'Title a' });
    expect(bare.playbackState).toBe('paused');
  });
  it('the stop handler stops the controller even where the browser refuses to install it', async () => {
    const { controller, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    handlers(controller).stop?.({ action: 'stop' });
    expect(controller.state.get().queue.items).toEqual([]);
    expect(controller.state.get().lifecycle.phase.kind).toBe('idle');
  });
});
