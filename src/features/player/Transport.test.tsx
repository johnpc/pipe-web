import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { Transport } from './Transport';

describe('Transport', () => {
  it('reflects the phase and drives every control', async () => {
    const { controller, engine, flush } = renderApp(<Transport />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByTestId('play-pause')).toHaveAttribute('data-phase', 'idle');
    await act(async () => {
      controller.playNow([mediaItem('a'), mediaItem('b')]);
      await flush();
    });
    expect(screen.getByTestId('buffering')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    act(() => {
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 20, duration: 100 });
    });
    expect(screen.queryByTestId('buffering')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Forward 10 seconds' }));
    expect(controller.state.get().currentTime).toBe(30);
    await userEvent.click(screen.getByRole('button', { name: 'Back 10 seconds' }));
    expect(controller.state.get().currentTime).toBe(20);
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(controller.state.get().currentTime).toBe(0);
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByTestId('play-pause')).toHaveAttribute('data-phase', 'paused');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await act(flush);
    expect(controller.state.get().queue.index).toBe(1);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
  });
  it('has a smaller variant', () => {
    renderApp(<Transport size="sm" />);
    expect(screen.getByTestId('play-pause').className).toContain('h-11');
  });
});
