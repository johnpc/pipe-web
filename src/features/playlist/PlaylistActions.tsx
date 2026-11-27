import type { ReactNode } from 'react';
import type { PlaylistResponse } from '../../core/api/types';
import { useLibrary } from '../../core/library/libraryContext';
import { toggleById } from '../../core/library/listOps';
import type { MediaItem, SavedPlaylist } from '../../core/library/models';
import { usePlayerController } from '../../core/player/react/playerContext';
import { useStore } from '../../core/store/useStore';
import { Button } from '../../core/ui/Button';

export function savedPlaylistFrom(id: string, p: PlaylistResponse, art: string): SavedPlaylist {
  return { id, name: p.name, thumbnail: art, uploader: p.uploader ?? '' };
}

/** Play all + Save playlist. */
export function PlaylistActions({
  id,
  playlist,
  items,
  art,
}: {
  id: string;
  playlist: PlaylistResponse;
  items: MediaItem[];
  art: string;
}): ReactNode {
  const controller = usePlayerController();
  const { playlists } = useLibrary();
  const saved = useStore(playlists).some((p) => p.id === id);
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <Button
        variant="primary"
        icon="play"
        disabled={items.length === 0}
        onClick={() => controller.playNow(items)}
      >
        Play all
      </Button>
      <Button
        icon={saved ? 'check' : 'saved'}
        aria-pressed={saved}
        data-testid="save-playlist"
        onClick={() => playlists.set((l) => toggleById(l, savedPlaylistFrom(id, playlist, art), (x) => x.id))}
      >
        {saved ? 'Saved' : 'Save playlist'}
      </Button>
    </div>
  );
}
