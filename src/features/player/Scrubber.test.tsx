import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { Scrubber } from './Scrubber';

describe('Scrubber', () => {
  it('is disabled with nothing to seek in', () => {
    renderApp(<Scrubber />);
    const slider = screen.getByRole('slider', { name: 'Seek' });
    expect(slider).toBeDisabled();
    expect(slider).toHaveAttribute('max', '1');
    expect(screen.getByTestId('elapsed')).toHaveTextContent('0:00');
    expect(screen.getByText('-0:00')).toBeInTheDocument();
  });
  it('shows the drag position while dragging and seeks once on release', async () => {
    const { controller, engine, flush } = renderApp(<Scrubber />);
    await act(async () => {
      controller.playNow([mediaItem('a', { duration: 200 })]);
      await flush();
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 50, duration: 200 });
    });
    const slider = screen.getByRole('slider', { name: 'Seek' });
    expect(slider).toHaveAttribute('max', '200');
    expect(screen.getByTestId('elapsed')).toHaveTextContent('0:50');
    expect(screen.getByText('-2:30')).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '120' } });
    expect(screen.getByTestId('elapsed')).toHaveTextContent('2:00');
    expect(controller.state.get().currentTime).toBe(50);
    fireEvent.pointerUp(slider);
    expect(controller.state.get().currentTime).toBe(120);
    expect(engine.calls).toContain('seek:120');
    fireEvent.keyUp(slider);
    expect(engine.calls.filter((c) => c.startsWith('seek:'))).toHaveLength(1);
    fireEvent.change(slider, { target: { value: '10' } });
    fireEvent.keyUp(slider, { key: 'ArrowLeft' });
    expect(controller.state.get().currentTime).toBe(10);
  });
  it('uses the item duration before the engine reports one, and locks for live streams', async () => {
    const { controller, flush, rerender } = renderApp(<Scrubber />);
    act(() => controller.playNow([mediaItem('a', { duration: 90 })]));
    expect(screen.getByRole('slider', { name: 'Seek' })).toHaveAttribute('max', '90');
    await act(flush);
    expect(screen.getByRole('slider', { name: 'Seek' })).toHaveAttribute('max', '2104');
    await act(async () => {
      controller.playNow([mediaItem('live', { duration: -1, isLive: true })]);
      await flush();
    });
    rerender(<Scrubber />);
    expect(screen.getByRole('slider', { name: 'Seek' })).toBeDisabled();
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });
});
