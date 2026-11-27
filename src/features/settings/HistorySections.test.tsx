import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createLibrary } from '../../core/library/library';
import { memoryStorage } from '../../core/kv/kv';
import { position, recentItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { HistorySections } from './HistorySections';

describe('HistorySections', () => {
  it('shows empty copy with disabled clears when there is nothing', () => {
    renderApp(<HistorySections />);
    expect(screen.getByText('No recent searches')).toBeInTheDocument();
    expect(screen.getByText('No watch history')).toBeInTheDocument();
    screen.getAllByRole('button', { name: 'Clear' }).forEach((b) => expect(b).toBeDisabled());
  });
  it('counts and clears search history, watch history and positions', async () => {
    const library = createLibrary(memoryStorage());
    library.searchHistory.set(['a', 'b', 'c']);
    library.recents.set([recentItem('x')]);
    library.positions.set({ x: position(10) });
    renderApp(<HistorySections />, { library });
    const search = screen.getByRole('region', { name: 'Search history' });
    expect(within(search).getByText('3 recent searches')).toBeInTheDocument();
    await userEvent.click(within(search).getByRole('button', { name: 'Clear' }));
    expect(library.searchHistory.get()).toEqual([]);
    const watch = screen.getByRole('region', { name: 'Watch history' });
    expect(within(watch).getByText('1 watched')).toBeInTheDocument();
    await userEvent.click(within(watch).getByRole('button', { name: 'Clear' }));
    expect(library.recents.get()).toEqual([]);
    await userEvent.click(within(watch).getByRole('button', { name: 'Reset' }));
    expect(library.positions.get()).toEqual({});
  });
});
