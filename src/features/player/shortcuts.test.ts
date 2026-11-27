import { describe, expect, it } from 'vitest';
import { harness, item } from '../../core/player/controller/testHarness';
import { handleShortcut, isTypingTarget } from './shortcuts';

describe('shortcuts', () => {
  it('maps keys to controller actions', async () => {
    const { controller, engine, flush } = harness();
    controller.playNow([item('a'), item('b')]);
    await flush();
    engine.emit({ type: 'playing' });
    engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    expect(handleShortcut('l', controller)).toBe(true);
    expect(controller.state.get().currentTime).toBe(20);
    handleShortcut('j', controller);
    handleShortcut('ArrowRight', controller);
    handleShortcut('ArrowLeft', controller);
    expect(controller.state.get().currentTime).toBe(10);
    handleShortcut(' ', controller);
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    handleShortcut('k', controller);
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    handleShortcut('n', controller);
    await flush();
    expect(controller.state.get().queue.index).toBe(1);
    handleShortcut('p', controller);
    expect(handleShortcut('z', controller)).toBe(false);
  });
  it('ignores typing targets', () => {
    expect(isTypingTarget(document.createElement('input'))).toBe(true);
    expect(isTypingTarget(document.createElement('div'))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
