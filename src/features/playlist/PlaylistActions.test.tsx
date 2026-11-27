import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { fixtures } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { PlaylistActions } from './PlaylistActions';
import { savedPlaylistFrom } from './playlistLogic';

describe('PlaylistActions', () => {
  it('plays every item and saves the playlist', async () => {
    const items = [mediaItem('a'), mediaItem('b')];
    const { controller, library } = renderApp(
      <PlaylistActions id="PL1" playlist={fixtures.playlist} items={items} art="art.jpg" />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Play all' }));
    expect(controller.state.get().queue.items.map((i) => i.videoId)).toEqual(['a', 'b']);
    await userEvent.click(screen.getByTestId('save-playlist'));
    expect(library.playlists.get()).toEqual([
      { id: 'PL1', name: 'MrBeast Best Videos', thumbnail: 'art.jpg', uploader: 'MrBeast' },
    ]);
    expect(screen.getByTestId('save-playlist')).toHaveTextContent('Saved');
    await userEvent.click(screen.getByTestId('save-playlist'));
    expect(library.playlists.get()).toEqual([]);
  });
  it('disables Play all for an empty playlist and tolerates a missing uploader', () => {
    renderApp(
      <PlaylistActions id="PL2" playlist={{ ...fixtures.playlist, uploader: null }} items={[]} art="" />,
    );
    expect(screen.getByRole('button', { name: 'Play all' })).toBeDisabled();
    expect(savedPlaylistFrom('PL2', { ...fixtures.playlist, uploader: null }, '').uploader).toBe('');
  });
});
