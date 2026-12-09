// Edge paths of the controller: superseded loads, codec filters, idle engine
// noise, refused autoplay, and what never gets persisted.
import { describe, expect, it, vi } from 'vitest';
import { harness, item, streams } from './testHarness';

describe('PlayerController edge paths', () => {
  it('seekBy applies the delta through the given seek', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    const seek = vi.fn();
    controller.seekBy(5, seek);
    expect(seek).toHaveBeenCalledWith(15);
  });
  it('drops the result (or failure) of a load that a newer one superseded', async () => {
    const { controller, engine, resolve, flush } = harness();
    let settleA: (s: ReturnType<typeof streams>) => void = () => undefined;
    let failB: (e: Error) => void = () => undefined;
    resolve
      .mockImplementationOnce(() => new Promise((res) => (settleA = res)))
      .mockImplementationOnce(() => new Promise((_res, rej) => (failB = rej)))
      .mockImplementationOnce(async () => streams());
    controller.playNow([item('a')]);
    controller.playNow([item('b')]);
    controller.playNow([item('c')]);
    settleA(streams());
    failB(new Error('late'));
    await flush();
    expect(engine.loads).toHaveLength(1);
    expect(controller.state.get().lifecycle.item?.videoId).toBe('c');
    expect(controller.state.get().error).toBeNull();
  });
  it('with SponsorBlock off no segments are fetched and nothing is skipped', async () => {
    const segments = [{ segment: [5, 15] as [number, number], category: 'sponsor', UUID: 'u' }];
    const { controller, engine, flush } = harness({ settings: { sponsorBlock: false }, segments });
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 6, duration: 30 });
    expect(controller.state.get().sponsorSegments).toEqual([]);
    expect(controller.state.get().currentTime).toBe(6);
    expect(engine.calls.filter((c) => c.startsWith('seek'))).toEqual([]);
  });
  it('skips are only applied while audibly playing', async () => {
    const segments = [{ segment: [5, 15] as [number, number], category: 'sponsor', UUID: 'u' }];
    const { controller, engine, flush } = harness({ segments });
    controller.playNow([item('a')]);
    await flush();
    controller.pause();
    engine.emit({ type: 'time', currentTime: 6, duration: 30 });
    expect(controller.state.get().lastSkip).toBeNull();
    expect(controller.state.get().currentTime).toBe(6);
  });
  it('a codec filter that rejects progressive audio falls back to HLS', async () => {
    const { controller, engine, flush } = harness({ canPlay: () => false });
    controller.playNow([item('a')]);
    await flush();
    expect(engine.loads[0]?.source.kind).toBe('hls');
    expect(controller.state.get().lifecycle.phase.kind).toBe('buffering');
  });
  it('live items and unknown durations never save a position', async () => {
    const { controller, engine, library, flush } = harness();
    controller.playNow([{ ...item('live'), isLive: true }]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 100, duration: Infinity });
    controller.stop();
    expect(library.positions.get()).toEqual({});
  });
  it('engine noise while idle changes nothing', () => {
    const { controller, engine } = harness();
    engine.emit({ type: 'pause' });
    engine.emit({ type: 'ended' });
    engine.emit({ type: 'error', message: 'x' });
    engine.emit({ type: 'time', currentTime: 9, duration: 30 });
    const s = controller.state.get();
    expect(s.lifecycle.phase.kind).toBe('idle');
    expect(s.currentTime).toBe(0);
    expect(s.error).toBeNull();
  });
  it('a refused autoplay leaves the item paused', async () => {
    const { controller, engine, flush } = harness();
    engine.play = async (): Promise<void> => {
      throw new Error('NotAllowedError');
    };
    controller.playNow([item('a')]);
    await flush();
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
  });
  it('a play() aborted by a newer load is not a refusal: the element will autoplay and report playing', async () => {
    const { controller, engine, flush } = harness();
    engine.play = async (): Promise<void> => {
      throw new DOMException('The play() request was interrupted by a new load request.', 'AbortError');
    };
    controller.playNow([item('a')]);
    await flush();
    expect(controller.state.get().lifecycle.phase.kind).toBe('buffering');
    engine.emit({ type: 'playing' });
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
  });
  it('resume on an empty queue is a no-op and the toast can be cleared', () => {
    const { controller, engine } = harness();
    controller.resume();
    expect(engine.calls.filter((c) => !/^(volume|muted|rate):/.test(c))).toEqual([]);
    controller.clearSkipToast();
    expect(controller.state.get().lastSkip).toBeNull();
  });
});
