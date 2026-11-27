import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { ChannelTabResponse } from '../../core/api/types';
import { fixtures, jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { ChannelPlaylists } from './ChannelPlaylists';
import { ChannelVideos } from './ChannelVideos';

const more = (nextpage: string | null): ChannelTabResponse => ({
  content: [
    { url: '/watch?v=more1', title: 'A later upload', thumbnail: '', duration: 60, uploaderName: 'MrBeast' },
  ],
  nextpage,
});

describe('ChannelVideos', () => {
  it('lists the channel uploads and loads more pages until the token runs out', async () => {
    let page = 0;
    stubPipedFetch((url) =>
      url.pathname.startsWith('/nextpage/') ? jsonResponse(more(page++ === 0 ? 'p2' : null)) : undefined,
    );
    renderApp(<ChannelVideos channel={{ ...fixtures.channel, nextpage: 'p1' }} tabData={null} />);
    const list = screen.getByRole('list', { name: 'Channel videos' });
    expect(within(list).getAllByTestId('video-row')).toHaveLength(5);
    expect(screen.queryByText(/Artist|MrBeast ·/)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findAllByText('A later upload')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Load more' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findAllByText('A later upload')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });
  it('stops paginating when a page fails and shows an empty state for a bare channel', async () => {
    stubPipedFetch(() => jsonResponse({ error: 'boom' }, 500));
    const { rerender } = renderApp(
      <ChannelVideos channel={{ ...fixtures.channel, relatedStreams: [], nextpage: 'p1' }} tabData={null} />,
    );
    expect(screen.getByRole('heading', { name: 'No videos' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /Load/ })).toBeNull());
    expect(screen.getByRole('heading', { name: 'No videos' })).toBeInTheDocument();
    rerender(<ChannelVideos channel={{ ...fixtures.channel, relatedStreams: [] }} tabData={null} />);
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });
  it('fetches a secondary tab by its token', async () => {
    stubPipedFetch((url) =>
      url.searchParams.get('data') === 'empty' ? jsonResponse({ content: [] }) : undefined,
    );
    const { rerender } = renderApp(<ChannelVideos channel={fixtures.channel} tabData="shorts-token" />);
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    expect(await screen.findAllByTestId('video-row')).toHaveLength(5);
    rerender(<ChannelVideos channel={fixtures.channel} tabData="empty" />);
    expect(await screen.findByRole('heading', { name: 'Nothing here yet' })).toBeInTheDocument();
  });
});

describe('ChannelPlaylists', () => {
  it('shows playlist cards that link to the playlist page', async () => {
    stubPipedFetch();
    renderApp(<ChannelPlaylists data="playlists-token" />, {
      routes: { '/playlist/:id': <p>playlist page</p> },
    });
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    const cards = await screen.findAllByTestId('playlist-card');
    expect(cards).toHaveLength(2);
    expect(screen.getByText('3 videos')).toBeInTheDocument();
    await userEvent.click(cards[0] as HTMLElement);
    expect(screen.getByText('playlist page')).toBeInTheDocument();
  });
  it('shows an empty state when the channel has none', async () => {
    stubPipedFetch(() => jsonResponse({ content: [] }));
    renderApp(<ChannelPlaylists data="playlists-token" />);
    expect(await screen.findByRole('heading', { name: 'No playlists' })).toBeInTheDocument();
  });
});
