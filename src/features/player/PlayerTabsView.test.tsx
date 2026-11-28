import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mediaItem } from '../../test/items';
import { CAPTION_TRACKS, fixtures, jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { PlayerTabs } from './PlayerTabsView';

const item = mediaItem('gar4U3n-ILY', {
  title: 'Guess What Age Punched You',
  artist: 'MrBeast',
  channelId: 'UCX6OQ3DkcsbYNE6H8uQQuVA',
});

/** The fake server attaches caption tracks to every stream; the JSON fixture alone has none. */
function stubStreams(patch: Record<string, unknown> = {}): void {
  stubPipedFetch((url) =>
    url.pathname.startsWith('/streams/') ? jsonResponse({ ...fixtures.streams, ...patch }) : undefined,
  );
}

async function playing(): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp(<PlayerTabs item={item} />, { routes: { '/watch/:id': <p>watch page</p> } });
  await act(async () => {
    app.controller.playNow([item]);
    await app.flush();
  });
  return app;
}

describe('PlayerTabs', () => {
  it('shows six real tabs with Queue selected and the queue list in the panel', async () => {
    stubStreams();
    await playing();
    const tabs = within(screen.getByTestId('player-tabs')).getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual([
      'Queue',
      'Up Next',
      'Chapters',
      'Info',
      'Comments',
      'Transcript',
    ]);
    expect(screen.getByRole('tab', { name: 'Queue' })).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('tabpanel')).getByTestId('queue')).toBeInTheDocument();
  });
  it('switches content per tab: chapters, info, comments, up next and transcript', async () => {
    stubStreams({ subtitles: CAPTION_TRACKS });
    await playing();
    await userEvent.click(screen.getByRole('tab', { name: 'Chapters' }));
    expect(await screen.findByRole('button', { name: /Introduction/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Info' }));
    expect(screen.getByText(/imagine being chained/)).toBeInTheDocument();
    expect(screen.getByText('Jun 27, 2026')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'MrBeast' })).toHaveAttribute(
      'href',
      '/channel/UCX6OQ3DkcsbYNE6H8uQQuVA',
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    expect((await screen.findAllByText('@MrBeast'))[0]).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Up Next' }));
    expect(screen.getByText('World’s Largest Dominoes Vs Store')).toBeInTheDocument();
    expect(screen.getAllByTestId('video-row')).toHaveLength(5);
    await userEvent.click(screen.getByRole('tab', { name: 'Transcript' }));
    expect(await screen.findByText('Welcome to the pipe demo clip.')).toBeInTheDocument();
  });
  it('has an empty state for each section when the instance offers nothing', async () => {
    stubStreams({ chapters: [], relatedStreams: [], subtitles: [], description: '' });
    stubPipedFetch((url) => {
      if (url.pathname.startsWith('/comments/')) return jsonResponse({ comments: [], disabled: false });
      if (url.pathname.startsWith('/streams/'))
        return jsonResponse({
          ...fixtures.streams,
          chapters: [],
          relatedStreams: [],
          subtitles: [],
          description: '',
        });
      return undefined;
    });
    await playing();
    await userEvent.click(screen.getByRole('tab', { name: 'Up Next' }));
    expect(await screen.findByText('Nothing up next')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Chapters' }));
    expect(screen.getByText('No chapters')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Comments' }));
    expect(await screen.findByText('No comments')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Transcript' }));
    expect(screen.getByText('No transcript available from this instance.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Info' }));
    expect(screen.getByText('No description.')).toBeInTheDocument();
  });
  it('shows a loading line while the details are on their way, but the queue at once', async () => {
    stubPipedFetch(() => new Response(new ReadableStream(), { status: 200 }));
    await playing();
    expect(screen.getByTestId('queue')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Chapters' }));
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });
  it('moves between tabs with the keyboard', async () => {
    stubStreams();
    await playing();
    const queue = screen.getByRole('tab', { name: 'Queue' });
    queue.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Up Next' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Up Next' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Transcript' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Transcript' })).toHaveAttribute('aria-selected', 'true');
  });
  it('closes the sheet when the channel link in Info is followed', async () => {
    stubStreams();
    const onNavigate = vi.fn();
    const app = renderApp(<PlayerTabs item={item} onNavigate={onNavigate} />, {
      routes: { '/channel/:id': <p>channel page</p> },
    });
    await act(async () => {
      app.controller.playNow([item]);
      await app.flush();
    });
    await userEvent.click(screen.getByRole('tab', { name: 'Info' }));
    await userEvent.click(await screen.findByRole('link', { name: 'MrBeast' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(screen.getByText('channel page')).toBeInTheDocument();
  });
});
