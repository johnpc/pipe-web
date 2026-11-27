import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useStore } from '../../core/store/useStore';
import { mediaItem } from '../../test/items';
import { setViewportWidth } from '../../test/matchMedia';
import { renderApp } from '../../test/render';
import { MiniPlayerBar } from './MiniPlayerBar';
import { playerSheet } from './playerUi';

function SheetState() {
  return <output data-testid="sheet-state">{useStore(playerSheet)}</output>;
}

describe('MiniPlayerBar', () => {
  it('stays hidden until something is queued', () => {
    renderApp(<MiniPlayerBar />);
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });
  it('shows the current item, its status, and drives play/pause and next', async () => {
    setViewportWidth(400);
    const { controller, engine, flush } = renderApp(<MiniPlayerBar />);
    await act(async () => {
      controller.playNow([mediaItem('a'), mediaItem('b')]);
      await flush();
    });
    expect(screen.getByTestId('mini-title')).toHaveTextContent('Title a');
    expect(screen.getByTestId('mini-status')).toHaveTextContent('Buffering…');
    act(() => engine.emit({ type: 'playing' }));
    expect(screen.getByTestId('mini-status')).toHaveTextContent('Artist a');
    expect(screen.queryByRole('button', { name: 'Back 10 seconds' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(controller.state.get().lifecycle.phase.kind).toBe('playing');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await act(flush);
    expect(screen.getByTestId('mini-title')).toHaveTextContent('Title b');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    act(() => engine.emit({ type: 'error', message: 'boom' }));
    act(() => engine.emit({ type: 'error', message: 'boom' }));
    expect(screen.getByTestId('mini-status')).toHaveTextContent("Couldn't play");
  });
  it('adds skip buttons and the clock on wide screens, and expands the sheet on tap', async () => {
    setViewportWidth(900);
    const { controller, engine, flush } = renderApp(
      <>
        <MiniPlayerBar />
        <SheetState />
      </>,
    );
    await act(async () => {
      controller.playNow([mediaItem('a', { duration: 100 })]);
      await flush();
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 30, duration: 100 });
    });
    expect(screen.getByText('0:30 / 1:40')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Forward 10 seconds' }));
    expect(controller.state.get().currentTime).toBe(40);
    await userEvent.click(screen.getByRole('button', { name: 'Back 10 seconds' }));
    expect(controller.state.get().currentTime).toBe(30);
    await userEvent.click(screen.getByRole('button', { name: 'Open player' }));
    expect(screen.getByTestId('sheet-state')).toHaveTextContent('expanded');
    act(() => playerSheet.set('collapsed'));
  });
});
