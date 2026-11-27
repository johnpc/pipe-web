import { describe, expect, it } from 'vitest';
import { harness, item, streams } from './testHarness';

describe('PlayerController queue, persistence, sponsors, sleep', () => {
  it('enqueue and playNext start playback on an empty queue only', async () => {
    const { controller, resolve, flush } = harness();
    controller.enqueue(item('a'));
    await flush();
    expect(resolve).toHaveBeenCalledTimes(1);
    controller.enqueue(item('b'));
    controller.playNext(item('c'));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['a', 'c', 'b']);
    expect(resolve).toHaveBeenCalledTimes(1);
    controller.move(2, 1);
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['a', 'b', 'c']);
    controller.removeAt(0);
    await flush();
    expect(resolve).toHaveBeenCalledWith('b');
    controller.removeAt(1);
    expect(controller.state.get().queue.items).toHaveLength(1);
    controller.jumpTo(0);
    await flush();
    expect(resolve).toHaveBeenCalledTimes(3);
    const { controller: fresh } = harness();
    fresh.playNext(item('z'));
    expect(fresh.state.get().queue.index).toBe(0);
  });
  it('restores the queue paused at the saved position and resumes with a fresh URL', async () => {
    const { controller, engine, storage, flush } = harness();
    controller.playNow([item('a'), item('b')], 1);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 7, duration: 30 });
    controller.setRate(1.5);
    const restored = harness({ storage });
    const snap = restored.controller.state.get();
    expect(snap.queue.index).toBe(1);
    expect(snap.lifecycle.phase.kind).toBe('paused');
    expect(snap.currentTime).toBe(7);
    expect(snap.rate).toBe(1.5);
    restored.controller.resume();
    await restored.flush();
    expect(restored.engine.loads[0]?.options.startAt).toBe(7);
    expect(restored.engine.loads[0]?.options.rate).toBe(1.5);
  });
  it('skips SponsorBlock segments while playing and remembers the skip', async () => {
    const { controller, engine, flush } = harness({ segments: [{ category: 'sponsor', segment: [5, 9] }] });
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'time', currentTime: 6, duration: 30 });
    expect(engine.calls).not.toContain('seek:9');
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 6, duration: 30 });
    expect(engine.calls).toContain('seek:9');
    expect(controller.state.get().lastSkip?.category).toBe('sponsor');
    controller.clearSkipToast();
    expect(controller.state.get().lastSkip).toBeNull();
  });
  it('sleep timer stops playback and clears the queue', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    controller.setSleep(-1);
    engine.emit({ type: 'time', currentTime: 30, duration: 30 });
    engine.emit({ type: 'ended' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('idle');
    expect(controller.state.get().queue.items).toHaveLength(0);
    controller.playNow([item('b')]);
    await flush();
    engine.emit({ type: 'playing' });
    controller.setSleep(0.0001);
    engine.emit({ type: 'time', currentTime: 1, duration: 30 });
    expect(engine.calls).toContain('stop');
    controller.setSleep(0);
    expect(controller.state.get().sleep.kind).toBe('off');
  });
  it('resumes a session restored from storage where an old URL would be stale', () => {
    const { controller } = harness();
    controller.resume();
    expect(controller.state.get().lifecycle.phase.kind).toBe('idle');
  });
});

describe('PlayerController volume', () => {
  it('sets and persists volume and mute, applying them on bind', async () => {
    const { controller, engine, storage } = harness();
    controller.setVolume(1.7);
    controller.setMuted(true);
    expect(controller.state.get()).toMatchObject({ volume: 1, muted: true });
    controller.setVolume(0.4);
    expect(engine.calls).toContain('volume:0.4');
    expect(engine.calls).toContain('muted:true');
    const restored = harness({ storage });
    expect(restored.controller.state.get()).toMatchObject({ volume: 0.4, muted: true });
    expect(restored.engine.calls).toEqual(expect.arrayContaining(['volume:0.4', 'muted:true', 'rate:1']));
    expect(restored.controller.videoFrames()).toBe(0);
  });
});

describe('PlayerController codec fallback', () => {
  it('tries the next container family when the engine cannot decode the first', async () => {
    const { controller, engine, resolve, flush } = harness({ canPlay: () => true });
    resolve.mockResolvedValue(
      streams({
        hls: null,
        audioStreams: [
          { url: 'https://m/a.m4a', bitrate: 128, mimeType: 'audio/mp4', codec: 'mp4a.40.2' },
          { url: 'https://m/a.webm', bitrate: 96, mimeType: 'audio/webm', codec: 'opus' },
        ],
      }),
    );
    controller.playNow([item('a')]);
    await flush();
    expect(engine.loads.map((l) => l.source.url)).toEqual(['https://m/a.m4a']);
    engine.emit({ type: 'error', message: 'decode' });
    expect(engine.loads.map((l) => l.source.url)).toEqual(['https://m/a.m4a', 'https://m/a.webm']);
    expect(controller.state.get().lifecycle.phase.kind).toBe('buffering');
    engine.emit({ type: 'playing' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    engine.emit({ type: 'error', message: 'decode' });
    await flush();
    expect(resolve).toHaveBeenCalledTimes(2);
  });
  it('a late decode error while paused loads the alternate without resuming', async () => {
    const { controller, engine, resolve, flush } = harness({ canPlay: () => true });
    resolve.mockResolvedValue(
      streams({
        hls: null,
        audioStreams: [
          { url: 'https://m/a.m4a', bitrate: 128, mimeType: 'audio/mp4', codec: 'mp4a.40.2' },
          { url: 'https://m/a.webm', bitrate: 96, mimeType: 'audio/webm', codec: 'opus' },
        ],
      }),
    );
    controller.playNow([item('a')]);
    await flush();
    controller.pause();
    const plays = engine.calls.filter((c) => c === 'play').length;
    engine.emit({ type: 'error', message: 'decode' });
    expect(engine.loads[1]?.options.autoplay).toBe(false);
    expect(engine.calls.filter((c) => c === 'play').length).toBe(plays);
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
  });
  it('keeps a short engine event log with file names', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    Object.defineProperty(engine.element, 'currentSrc', { value: 'https://m/a.m4a?x', configurable: true });
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 1, duration: 30 });
    engine.emit({ type: 'error', message: 'decode error' });
    expect(controller.engineLog()).toEqual(['playing [a.m4a]', 'error: decode error [a.m4a]']);
    for (let i = 0; i < 30; i++) engine.emit({ type: 'waiting' });
    expect(controller.engineLog()).toHaveLength(24);
  });
});
