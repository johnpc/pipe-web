import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { QueueList } from './QueueList';

describe('QueueList', () => {
  it('renders nothing for an empty queue', () => {
    renderApp(<QueueList />);
    expect(screen.queryByTestId('queue')).toBeNull();
  });
  it('lists the queue, marks the current item and edits it', async () => {
    const { controller, flush } = renderApp(<QueueList />);
    await act(async () => {
      controller.playNow([mediaItem('a'), mediaItem('b'), mediaItem('c')]);
      await flush();
    });
    expect(screen.getByRole('heading', { name: 'Up next · 3' })).toBeInTheDocument();
    const rows = screen.getAllByTestId('queue-row');
    expect(rows[0]).toHaveAttribute('aria-current', 'true');
    expect(within(rows[0] as HTMLElement).getByRole('button', { name: 'Move Title a down' })).toBeDisabled();
    expect(within(rows[2] as HTMLElement).getByRole('button', { name: 'Move Title c up' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Move Title b down' }));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['b', 'a', 'c']);
    await userEvent.click(screen.getByRole('button', { name: 'Move Title b up' }));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['a', 'b', 'c']);
    await userEvent.click(screen.getByRole('button', { name: /^Title c/ }));
    await act(flush);
    expect(controller.state.get().queue.index).toBe(2);
    expect(screen.getAllByTestId('queue-row')[2]).toHaveAttribute('aria-current', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Remove Title a' }));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['b', 'c']);
  });
});
