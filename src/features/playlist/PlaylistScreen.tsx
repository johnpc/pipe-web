import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { usePlaylist } from '../../core/api/queries';
import { AsyncScreen } from '../../core/ui/AsyncScreen';
import { PageHeader } from '../../core/ui/PageHeader';
import { Thumb } from '../../core/ui/Thumb';
import { VideoList } from '../../core/ui/VideoList';
import { RequireInstance } from '../instance/RequireInstance';
import { PlaylistActions } from './PlaylistActions';
import { playlistItems } from './playlistLogic';

function PlaylistBody({ id }: { id: string }): ReactNode {
  const playlist = usePlaylist(id);
  return (
    <AsyncScreen query={playlist} title="Playlist">
      {(p, back) => {
        const items = playlistItems(p);
        const art = p.thumbnailUrl ?? items[0]?.thumbnail ?? '';
        return (
          <div data-testid="playlist">
            <PageHeader title={p.name} back={back} />
            <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-end">
              <Thumb src={art} eager className="w-full sm:w-64" />
              <div className="flex-1">
                <h2 className="text-xl font-bold">{p.name}</h2>
                <p className="text-sm text-muted">
                  {[p.uploader, `${items.length} videos`].filter(Boolean).join(' · ')}
                </p>
                <PlaylistActions id={id} playlist={p} items={items} art={art} />
              </div>
            </div>
            <VideoList items={items} label="Playlist videos" />
          </div>
        );
      }}
    </AsyncScreen>
  );
}

/** `/playlist?list=<id>` — YouTube's playlist address. */
export function PlaylistScreen(): ReactNode {
  const id = useSearchParams()[0].get('list') ?? '';
  return (
    <RequireInstance>
      <PlaylistBody key={id} id={id} />
    </RequireInstance>
  );
}
