import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mediaItem, position } from '../../test/items';
import { renderApp } from '../../test/render';
import { VideoList } from './VideoList';
import { VideoRow } from './VideoRow';

const item = mediaItem('abc', { uploaded: Date.now() - 3 * 86_400_000 });

describe('VideoRow', () => {
  it('links to the detail page with title, artist and date', async () => {
    renderApp(
      <ul>
        <VideoRow item={item} />
      </ul>,
      { routes: { '/watch/:id': <p>watch page</p> } },
    );
    expect(screen.getByTestId('row-title')).toHaveTextContent('Title abc');
    expect(screen.getByText('Artist abc · 3 days ago')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: /Title abc/ }));
    expect(screen.getByText('watch page')).toBeInTheDocument();
  });
  it('plays on tap when asked, and can hide the artist', async () => {
    const { controller } = renderApp(
      <ul>
        <VideoRow item={item} playOnTap showArtist={false} />
      </ul>,
    );
    expect(screen.queryByText(/Artist abc/)).toBeNull();
    expect(screen.getByText('3 days ago')).toBeInTheDocument();
    const tap = screen.getByTestId('row-title').closest('button');
    expect(tap).not.toBeNull();
    if (tap) await userEvent.click(tap);
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['abc']);
  });
  it('shows watched progress and the Watched label from the library', () => {
    const { library, rerender } = renderApp(
      <ul>
        <VideoRow item={item} />
      </ul>,
    );
    act(() => library.positions.set({ abc: position(150) }));
    expect(screen.getByTestId('video-row').querySelector('.bg-accent')).toHaveStyle({ width: '50%' });
    act(() => library.positions.set({ abc: position(300, 300, true) }));
    expect(screen.getByText('Watched')).toBeInTheDocument();
    rerender(
      <ul>
        <VideoRow item={{ ...item, duration: 0 }} trailing={<span>tail</span>} />
      </ul>,
    );
    expect(screen.getByText('tail')).toBeInTheDocument();
  });
  it('offers play next, add to queue and save from its menu', async () => {
    const { controller, library } = renderApp(
      <ul>
        <VideoRow item={item} />
      </ul>,
    );
    const open = async () =>
      userEvent.click(screen.getByRole('button', { name: 'More actions for Title abc' }));
    await open();
    const menu = screen.getByTestId('row-menu');
    await userEvent.click(within(menu).getByRole('button', { name: 'Save for later' }));
    expect(library.saved.get().map((i) => i.videoId)).toEqual(['abc']);
    expect(screen.queryByTestId('row-menu')).toBeNull();
    await open();
    expect(within(screen.getByTestId('row-menu')).getByText('Remove from Saved')).toBeInTheDocument();
    await userEvent.click(
      within(screen.getByTestId('row-menu')).getByRole('button', { name: 'Add to queue' }),
    );
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['abc']);
    await open();
    await userEvent.click(within(screen.getByTestId('row-menu')).getByRole('button', { name: 'Play next' }));
    await open();
    await userEvent.click(within(screen.getByTestId('row-menu')).getByRole('button', { name: 'Play' }));
    expect(controller.state.get().queue.index).toBe(0);
    await open();
    await userEvent.click(
      within(screen.getByTestId('row-menu')).getByRole('button', { name: 'Remove from Saved' }),
    );
    expect(library.saved.get()).toEqual([]);
  });
  it('marks the row of the item playing now', async () => {
    const { controller, flush } = renderApp(
      <ul>
        <VideoRow item={item} />
        <VideoRow item={mediaItem('other')} />
      </ul>,
    );
    expect(screen.queryByText('Playing')).toBeNull();
    await act(async () => {
      controller.playNow([item]);
      await flush();
    });
    const rows = screen.getAllByTestId('video-row');
    expect(rows[0]).toHaveAttribute('aria-current', 'true');
    expect(rows[0]).toHaveClass('bg-accent/10');
    expect(rows[1]).not.toHaveAttribute('aria-current');
    expect(within(rows[0] as HTMLElement).getByText('Playing')).toBeInTheDocument();
    expect(within(rows[1] as HTMLElement).getByText('5:00')).toBeInTheDocument();
  });
  it('shows a premiere with its badge and start instead of a LIVE label', () => {
    const premiere = mediaItem('p', { duration: -1, isLive: false, premiereAt: Date.UTC(2099, 0, 1, 20, 0) });
    renderApp(
      <ul>
        <VideoRow item={premiere} showArtist={false} />
      </ul>,
    );
    expect(screen.getByText('PREMIERE')).toBeInTheDocument();
    expect(screen.queryByText('LIVE')).toBeNull();
    expect(
      screen.getByText(/^Premieres [A-Z][a-z]{2} \d{1,2}, 2099 · \d{1,2}:\d{2} [AP]M$/),
    ).toBeInTheDocument();
  });
  it('appends extra entries to its menu under their exact names', async () => {
    const onPick = vi.fn();
    renderApp(
      <ul>
        <VideoRow item={item} menu={[{ icon: 'trash', label: 'Remove Title abc from history', onPick }]} />
      </ul>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions for Title abc' }));
    const entries = within(screen.getByTestId('row-menu')).getAllByRole('button');
    expect(entries.map((b) => b.textContent)).toEqual([
      '',
      'Play',
      'Play next',
      'Add to queue',
      'Save for later',
      'Remove Title abc from history',
    ]);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Title abc from history' }));
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('row-menu')).toBeNull();
  });
});

describe('VideoList', () => {
  it('renders one row per item under a label', () => {
    renderApp(<VideoList items={[mediaItem('a'), mediaItem('b')]} label="Videos" playOnTap showArtist />);
    const list = screen.getByRole('list', { name: 'Videos' });
    expect(within(list).getAllByTestId('video-row')).toHaveLength(2);
    expect(
      within(list)
        .getAllByTestId('row-title')
        .map((h) => h.closest('button')?.tagName),
    ).toEqual(['BUTTON', 'BUTTON']);
  });
  it('loads the first eight thumbnails eagerly and the rest lazily', () => {
    const items = Array.from({ length: 10 }, (_, i) => mediaItem(`v${i}`));
    renderApp(<VideoList items={items} label="Videos" />);
    const loading = screen
      .getAllByRole('presentation', { hidden: true })
      .filter((el) => el.tagName === 'IMG')
      .map((img) => img.getAttribute('loading'));
    expect(loading).toEqual([...Array<string>(8).fill('eager'), 'lazy', 'lazy']);
  });
});
