import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createLibrary } from '../../core/library/library';
import { memoryStorage } from '../../core/kv/kv';
import { fixtures, jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { SearchEmpty } from './SearchEmpty';

describe('SearchEmpty', () => {
  it('shows the generic prompt with no history and no uploader chips', async () => {
    stubPipedFetch();
    renderApp(<SearchEmpty onPick={() => undefined} />);
    expect(screen.getByRole('heading', { name: 'Search Piped' })).toBeInTheDocument();
    await Promise.resolve();
    expect(screen.queryByText('Channels people are watching')).toBeNull();
  });
  it('offers recent searches (pick / clear) and trending channels', async () => {
    const trending = fixtures.trending.map((t, i) => ({
      ...t,
      uploaderUrl: `/channel/UC${i % 2}`,
      uploaderName: `Creator ${i % 2}`,
    }));
    stubPipedFetch((url) => (url.pathname === '/trending' ? jsonResponse(trending) : undefined));
    const library = createLibrary(memoryStorage());
    library.searchHistory.set(['cats', 'dogs']);
    const onPick = vi.fn();
    renderApp(<SearchEmpty onPick={onPick} />, { library, routes: { '/channel/:id': <p>channel page</p> } });
    await userEvent.click(screen.getByRole('button', { name: 'dogs' }));
    expect(onPick).toHaveBeenCalledWith('dogs');
    const chips = await screen.findAllByRole('link', { name: /Creator/ });
    expect(chips).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(library.searchHistory.get()).toEqual([]);
    expect(screen.queryByText('Recent searches')).toBeNull();
    await userEvent.click(screen.getByRole('link', { name: 'Creator 1' }));
    expect(screen.getByText('channel page')).toBeInTheDocument();
  });
});
