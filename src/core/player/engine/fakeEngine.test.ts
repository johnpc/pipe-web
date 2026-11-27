import { describe, expect, it } from 'vitest';
import { createFakeEngine } from './fakeEngine';

describe('fakeEngine', () => {
  it('records every call, exposes time and length, and fans out events', async () => {
    const engine = createFakeEngine();
    engine.time = 4;
    engine.length = 9;
    expect(engine.currentTime).toBe(4);
    expect(engine.duration).toBe(9);
    engine.load({ kind: 'hls', url: 'u' }, { startAt: 0, rate: 1, autoplay: true });
    await engine.play();
    engine.pause();
    engine.seek(2);
    engine.setRate(2);
    engine.stop();
    expect(engine.calls).toEqual(['load', 'play', 'pause', 'seek:2', 'rate:2', 'stop']);
    expect(engine.time).toBe(2);
    expect(engine.loads[0]?.source).toEqual({ kind: 'hls', url: 'u' });
    const seen: string[] = [];
    const off = engine.subscribe((e) => seen.push(e.type));
    engine.emit({ type: 'playing' });
    off();
    engine.emit({ type: 'pause' });
    expect(seen).toEqual(['playing']);
  });
});
