import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { WatchActions } from './WatchActions';

const item = mediaItem('v1');

describe('WatchActions', () => {
  it('plays, queues and saves a playable video', async () => {
    const { controller, library } = renderApp(<WatchActions item={item} kind="playable" />);
    await userEvent.click(screen.getByRole('button', { name: 'Add to queue' }));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['v1']);
    await userEvent.click(screen.getByRole('button', { name: 'Play next' }));
    expect(controller.state.get().queue.items).toHaveLength(1);
    await userEvent.click(screen.getByTestId('play-button'));
    expect(controller.state.get().queue.index).toBe(0);
    const save = screen.getByRole('button', { name: 'Save for later' });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(save);
    expect(library.saved.get()[0]?.videoId).toBe('v1');
    expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('offers Watch live for a stream and only Save for a premiere or unavailable video', () => {
    const { rerender } = renderApp(<WatchActions item={{ ...item, isLive: true }} kind="live" />);
    expect(screen.getByTestId('play-button')).toHaveTextContent('Watch live');
    expect(screen.queryByRole('button', { name: 'Play next' })).toBeNull();
    rerender(<WatchActions item={item} kind="premiere" />);
    expect(screen.queryByTestId('play-button')).toBeNull();
    // Save and Share stay; nothing that would start playback.
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.queryByTestId('play-button')).toBeNull();
    rerender(<WatchActions item={item} kind="unavailable" />);
    expect(screen.getByRole('button', { name: 'Save for later' })).toBeInTheDocument();
  });
});
