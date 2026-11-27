import { act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';

function Shortcuts() {
  useKeyboardShortcuts();
  return <input aria-label="field" />;
}

describe('useKeyboardShortcuts', () => {
  it('ignores keys with no queue, with modifiers or while typing; otherwise drives the player', async () => {
    const { controller, engine, flush, unmount } = renderApp(<Shortcuts />);
    await userEvent.keyboard('l');
    expect(controller.state.get().currentTime).toBe(0);
    await act(async () => {
      controller.playNow([mediaItem('a', { duration: 100 })]);
      await flush();
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 10, duration: 100 });
    });
    await userEvent.keyboard('{Control>}l{/Control}');
    await userEvent.keyboard('{Alt>}l{/Alt}');
    expect(controller.state.get().currentTime).toBe(10);
    await userEvent.type(document.querySelector('input') as HTMLInputElement, 'l');
    expect(controller.state.get().currentTime).toBe(10);
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard('l');
    expect(controller.state.get().currentTime).toBe(20);
    await userEvent.keyboard('z');
    expect(controller.state.get().currentTime).toBe(20);
    unmount();
    await userEvent.keyboard('l');
    expect(controller.state.get().currentTime).toBe(20);
  });
});
