import { describe, expect, it } from 'vitest';
import { harness, item, streams } from './testHarness';

describe('PlayerController', () => {
  it('playNow resolves, loads the audio stream and plays', async () => {
    const { controller, engine, resolve, library, flush } = harness();
    controller.playNow([item('a'), item('b')]);
    expect(controller.state.get().lifecycle.phase.kind).toBe('resolving');
    await flush();
    expect(resolve).toHaveBeenCalledWith('a');
    expect(engine.loads[0]?.source).toEqual({
      kind: 'progressive',
      url: 'https://m/a.m4a',
      mimeType: 'audio/mp4',
      audioOnly: true,
      bitrate: 128,
    });
    expect(engine.calls).toContain('play');
    expect(controller.state.get().lifecycle.phase.kind).toBe('buffering');
    engine.emit({ type: 'playing' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    expect(library.recents.get()[0]?.videoId).toBe('a');
  });
  it('video mode loads HLS and reloads in place when toggled', async () => {
    const { controller, engine, flush } = harness({ settings: { videoMode: true } });
    controller.playNow([item('a')]);
    await flush();
    expect(engine.loads[0]?.source.kind).toBe('hls');
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 12, duration: 30 });
    controller.setVideoMode(false);
    await flush();
    expect(engine.loads[1]?.source.kind).toBe('progressive');
    expect(engine.loads[1]?.options.startAt).toBe(12);
  });
  it('pause / resume / toggle drive the engine and phase', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    controller.togglePlayPause();
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    expect(engine.calls.at(-1)).toBe('pause');
    controller.togglePlayPause();
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    engine.emit({ type: 'pause' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    controller.resume();
    engine.emit({ type: 'waiting' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('buffering');
  });
  it('seek, skip, next, previous', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a'), item('b')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    controller.skip(10);
    expect(controller.state.get().currentTime).toBe(20);
    controller.seek(99);
    expect(controller.state.get().currentTime).toBe(30);
    controller.previous();
    expect(controller.state.get().currentTime).toBe(0);
    controller.next();
    await flush();
    expect(controller.state.get().queue.index).toBe(1);
    controller.next();
    expect(controller.state.get().queue.index).toBe(1);
    engine.emit({ type: 'time', currentTime: 1, duration: 30 });
    controller.previous();
    await flush();
    expect(controller.state.get().queue.index).toBe(0);
  });
  it('a finished item advances and is marked completed; the last item pauses', async () => {
    const { controller, engine, library, flush } = harness();
    controller.playNow([item('a'), item('b')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 29.8, duration: 30 });
    engine.emit({ type: 'ended' });
    await flush();
    expect(library.positions.get()['a']?.completed).toBe(true);
    expect(controller.state.get().queue.index).toBe(1);
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 30, duration: 30 });
    engine.emit({ type: 'ended' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
  });
  it('a premature end re-resolves from where it stopped, a second one fails', async () => {
    const { controller, engine, resolve, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    engine.emit({ type: 'ended' });
    await flush();
    expect(resolve).toHaveBeenCalledTimes(2);
    expect(engine.loads[1]?.options.startAt).toBe(10);
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 11, duration: 30 });
    engine.emit({ type: 'ended' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('failed');
    expect(controller.state.get().error).toBe('Stream ended early');
    controller.resume();
    await flush();
    expect(resolve).toHaveBeenCalledTimes(3);
  });
  it('resolve failures and unplayable streams surface after one retry', async () => {
    const { controller, resolve, flush } = harness();
    resolve.mockRejectedValue(new Error('down'));
    controller.playNow([item('a')]);
    await flush();
    await flush();
    expect(controller.state.get().lifecycle.phase).toEqual({ kind: 'failed', message: 'down' });
    resolve.mockResolvedValue(streams({ hls: null, audioStreams: [], videoStreams: [] }));
    controller.playNow([item('b')]);
    await flush();
    await flush();
    expect(controller.state.get().error).toBe('This video has no playable stream');
  });
  it('engine errors become load failures once every source family has been tried', async () => {
    const { controller, engine, resolve, flush } = harness();
    resolve.mockResolvedValue(streams({ hls: null }));
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'error', message: 'decode' });
    await flush();
    engine.emit({ type: 'error', message: 'decode' });
    expect(controller.state.get().lifecycle.phase).toEqual({ kind: 'failed', message: 'decode' });
  });
});
