import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fixtures } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { SearchResults } from './SearchResults';

describe('SearchResults', () => {
  it('groups channels, playlists and videos from a search response', async () => {
    renderApp(<SearchResults items={fixtures.search.items} />, {
      routes: { '/channel/:id': <p>channel page</p>, '/playlist/:id': <p>playlist page</p> },
    });
    const channels = screen.getByRole('list', { name: 'Channels' });
    expect(within(channels).getAllByTestId('channel-row')).toHaveLength(2);
    expect(within(channels).getByText('339M subscribers')).toBeInTheDocument();
    const playlists = screen.getByRole('list', { name: 'Playlists' });
    expect(within(playlists).getByText('Playlist · MrBeast')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Videos' })).getAllByTestId('video-row')).toHaveLength(5);
    await userEvent.click(within(playlists).getByTestId('playlist-row'));
    expect(screen.getByText('playlist page')).toBeInTheDocument();
  });
  it('omits empty groups and optional details', async () => {
    renderApp(
      <SearchResults
        items={[
          { type: 'channel', url: '/channel/UCx', name: 'Solo', thumbnail: '' },
          { type: 'playlist', url: '/playlist?list=PL1', name: 'Mix', thumbnail: '' },
        ]}
      />,
      { routes: { '/channel/:id': <p>channel page</p> } },
    );
    expect(screen.queryByText(/subscribers/)).toBeNull();
    expect(screen.getByText('Playlist')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Videos' }).children).toHaveLength(0);
    await userEvent.click(screen.getByTestId('channel-row'));
    expect(screen.getByText('channel page')).toBeInTheDocument();
  });
});
