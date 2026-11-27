import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createLibrary } from '../../core/library/library';
import { memoryStorage } from '../../core/kv/kv';
import { mediaItem } from '../../test/items';
import { stubOfflineFetch, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { FeedControls } from './FeedControls';
import { FeedLists } from './FeedLists';
import { useFeed } from './useFeed';

describe('FeedControls', () => {
  it('changes the sort and toggles Hide watched in settings', async () => {
    const onSort = vi.fn();
    const { settings } = renderApp(<FeedControls sort="newest" onSort={onSort} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sort feed' }), 'channel');
    expect(onSort).toHaveBeenCalledWith('channel');
    const hide = screen.getByRole('button', { name: 'Hide watched' });
    expect(hide).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(hide);
    expect(settings.get().hideWatched).toBe(true);
    expect(screen.getByRole('button', { name: 'Hide watched' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('FeedLists', () => {
  it('shows the uploads under their heading when nothing is live', () => {
    renderApp(<FeedLists items={[mediaItem('a'), mediaItem('b')]} />);
    expect(screen.getByRole('list', { name: 'Feed' }).querySelectorAll('li')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Latest from channels you follow' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Live & upcoming' })).toBeNull();
  });
  it('puts live items first under their own heading', () => {
    renderApp(<FeedLists items={[mediaItem('l', { isLive: true }), mediaItem('u')]} />);
    expect(screen.getByRole('heading', { name: 'Live & upcoming' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Latest from channels you follow' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Live and upcoming' }).querySelectorAll('li')).toHaveLength(1);
    expect(screen.getByRole('list', { name: 'Feed' }).querySelectorAll('li')).toHaveLength(1);
  });
});

function FeedProbe() {
  const feed = useFeed();
  return (
    <output data-testid="feed">
      {JSON.stringify({
        n: feed.items.length,
        loading: feed.loading,
        allFailed: feed.allFailed,
        following: feed.followingCount,
      })}
      <button type="button" onClick={feed.refetch}>
        refetch
      </button>
    </output>
  );
}

describe('useFeed', () => {
  it('is empty with nobody followed', () => {
    stubPipedFetch();
    renderApp(<FeedProbe />);
    expect(screen.getByTestId('feed')).toHaveTextContent(
      '"n":0,"loading":false,"allFailed":false,"following":0',
    );
  });
  it('fans out one request per followed channel and merges the uploads', async () => {
    const fetchStub = stubPipedFetch();
    const library = createLibrary(memoryStorage());
    library.following.set([
      { id: 'UC1', name: 'One', thumbnail: '' },
      { id: 'UC2', name: 'Two', thumbnail: '' },
    ]);
    renderApp(<FeedProbe />, { library });
    expect(screen.getByTestId('feed')).toHaveTextContent('"loading":true');
    await screen.findByText(/"n":10/);
    expect(fetchStub).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: 'refetch' }));
    expect(fetchStub.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
  it('reports a total failure so the screen can offer a retry', async () => {
    stubOfflineFetch();
    const library = createLibrary(memoryStorage());
    act(() => library.following.set([{ id: 'UC1', name: 'One', thumbnail: '' }]));
    renderApp(<FeedProbe />, { library });
    await screen.findByText(/"allFailed":true/);
  });
});
