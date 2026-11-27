import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Route, Routes } from 'react-router';
import { mediaItem } from '../test/items';
import { setViewportWidth } from '../test/matchMedia';
import { renderApp } from '../test/render';
import { AppShell } from './AppShell';

const shell = (
  <Routes>
    <Route element={<AppShell />}>
      <Route path="*" element={<p>page content</p>} />
    </Route>
  </Routes>
);

describe('AppShell', () => {
  it('is the phone layout under 768px: tab bar, no sidebar, no column', () => {
    setViewportWidth(400);
    renderApp(shell);
    expect(screen.getByTestId('app-root')).toHaveAttribute('data-layout', 'phone');
    expect(screen.getByText('page content')).toBeInTheDocument();
    expect(screen.getByTestId('tab-bar')).toBeInTheDocument();
    expect(screen.queryByTestId('sidebar')).toBeNull();
    expect(screen.queryByTestId('now-playing-column')).toBeNull();
    expect(screen.getByTestId('media-mount')).toBeInTheDocument();
  });
  it('is the tablet layout from 768px and the desktop layout from 1280px', () => {
    setViewportWidth(800);
    renderApp(shell);
    expect(screen.getByTestId('app-root')).toHaveAttribute('data-layout', 'tablet');
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.queryByTestId('tab-bar')).toBeNull();
    act(() => setViewportWidth(1400));
    expect(screen.getByTestId('app-root')).toHaveAttribute('data-layout', 'desktop');
    expect(screen.getByTestId('now-playing-column')).toBeInTheDocument();
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });
  it('wires keyboard shortcuts to the player once something is queued', async () => {
    setViewportWidth(1400);
    const { controller, engine, flush } = renderApp(shell);
    await userEvent.keyboard('k');
    expect(controller.state.get().lifecycle.phase.kind).toBe('idle');
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
      engine.emit({ type: 'playing' });
    });
    await userEvent.keyboard('k');
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    await userEvent.keyboard('{Meta>}k{/Meta}');
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    screen.getByRole('slider', { name: 'Seek' }).focus();
    await userEvent.keyboard('k');
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
  });
});
