import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { FullPlayerSheet } from './FullPlayerSheet';
import { NowPlayingBody } from './NowPlayingBody';
import { NowPlayingColumn } from './NowPlayingColumn';
import { playerSheet } from './playerUi';

describe('NowPlayingBody', () => {
  it('says so when nothing is playing', () => {
    renderApp(<NowPlayingBody />);
    expect(screen.getByText('Nothing playing')).toBeInTheDocument();
  });
  it('shows the item, the status line and the queue tab, and reaches the detail page from Info', async () => {
    const onNavigate = vi.fn();
    const { controller, engine, flush } = renderApp(<NowPlayingBody onNavigate={onNavigate} />, {
      routes: { '/channel/:id': <p>channel page</p>, '/watch/:id': <p>watch page</p> },
    });
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
    });
    expect(screen.getByTestId('now-playing-title')).toHaveTextContent('Title a');
    expect(screen.getByTestId('player-status')).toHaveTextContent('Buffering…');
    act(() => engine.emit({ type: 'playing' }));
    expect(screen.queryByTestId('player-status')).toBeNull();
    expect(screen.getByTestId('queue')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Queue' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Info' }));
    await userEvent.click(await screen.findByRole('link', { name: 'Open details page' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(screen.getByText('watch page')).toBeInTheDocument();
  });
  it('shows the artist as text when the channel is unknown and colours a failure', async () => {
    const { controller, engine, flush } = renderApp(<NowPlayingBody />, {
      routes: { '/channel/:id': <p>channel page</p> },
    });
    await act(async () => {
      controller.playNow([mediaItem('a', { channelId: null })]);
      await flush();
      engine.emit({ type: 'error', message: 'x' });
      await flush();
      engine.emit({ type: 'error', message: 'x' });
    });
    expect(screen.queryByRole('link', { name: 'Artist a' })).toBeNull();
    expect(screen.getByText('Artist a', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByTestId('player-status')).toHaveClass('text-danger');
  });
  it('links the artist to the channel', async () => {
    const { controller, flush } = renderApp(<NowPlayingBody />, {
      routes: { '/channel/:id': <p>channel page</p> },
    });
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
    });
    await userEvent.click(screen.getByRole('link', { name: 'Artist a' }));
    expect(screen.getByText('channel page')).toBeInTheDocument();
  });
});

describe('FullPlayerSheet', () => {
  it('opens from the sheet store and collapses from its button', async () => {
    renderApp(<FullPlayerSheet />);
    expect(screen.queryByTestId('full-player')).toBeNull();
    act(() => playerSheet.set('expanded'));
    expect(screen.getByTestId('full-player')).toBeInTheDocument();
    expect(screen.getByText('Now Playing')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Collapse player' }));
    expect(playerSheet.get()).toBe('collapsed');
    expect(screen.queryByTestId('full-player')).toBeNull();
  });
});

describe('NowPlayingColumn', () => {
  it('is a labelled aside holding the player', () => {
    renderApp(<NowPlayingColumn />);
    expect(screen.getByRole('complementary', { name: 'Now playing' })).toHaveAttribute(
      'data-testid',
      'now-playing-column',
    );
    expect(screen.getByText('Nothing playing')).toBeInTheDocument();
  });
});
