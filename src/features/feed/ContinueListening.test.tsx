import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createLibrary } from '../../core/library/library';
import { memoryStorage } from '../../core/kv/kv';
import { position, recentItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { ContinueListening } from './ContinueListening';

describe('ContinueListening', () => {
  it('is absent without resumable items', () => {
    renderApp(<ContinueListening />);
    expect(screen.queryByTestId('continue-listening')).toBeNull();
  });
  it('shows unfinished items with their progress and resumes on tap', async () => {
    const library = createLibrary(memoryStorage());
    library.recents.set([recentItem('a'), recentItem('done'), recentItem('fresh')]);
    library.positions.set({ a: position(120), done: position(300, 300, true), fresh: position(10) });
    const { controller } = renderApp(<ContinueListening />, { library });
    const shelf = screen.getByRole('region', { name: 'Continue listening' });
    expect(within(shelf).getAllByRole('listitem')).toHaveLength(1);
    expect(shelf.querySelector('.bg-accent')).toHaveStyle({ width: '40%' });
    await userEvent.click(within(shelf).getByRole('button', { name: /Title a/ }));
    expect(controller.state.get().queue.items[0]?.videoId).toBe('a');
  });
});
