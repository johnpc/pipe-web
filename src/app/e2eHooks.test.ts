import { describe, expect, it } from 'vitest';
import { harness, item } from '../core/player/controller/testHarness';
import { createTestHooks, isE2E, probe } from './e2eHooks';

describe('e2eHooks', () => {
  it('detects the e2e flag', () => {
    expect(isE2E('?e2e=1')).toBe(true);
    expect(isE2E('?x=1')).toBe(false);
  });
  it('probes and drives the controller', async () => {
    const { controller, library, engine, flush } = harness();
    const calls: unknown[] = [];
    const hooks = createTestHooks((p) => calls.push(p), library, controller);
    expect(probe(controller)).toMatchObject({
      phase: 'idle',
      title: null,
      currentTime: 0,
      duration: 0,
      queue: [],
      index: -1,
      audioLanguage: null,
    });
    hooks.setSettings({ instance: 'x' });
    hooks.follow([{ id: 'c', name: 'C', thumbnail: '' }]);
    expect(calls).toEqual([{ instance: 'x' }]);
    expect(library.following.get()).toHaveLength(1);
    controller.playNow([item('a')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 3, duration: 30 });
    hooks.seek(10);
    expect(hooks.playerState()).toMatchObject({
      phase: 'playing',
      title: 'Title a',
      currentTime: 10,
      queue: ['Title a'],
      index: 0,
      audioLanguage: null,
    });
  });
});
