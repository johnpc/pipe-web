import type { ReactNode } from 'react';
import type { MediaItem } from '../../core/library/models';
import { usePlayerController } from '../../core/player/react/playerContext';
import { Button } from '../../core/ui/Button';
import { useRowActions } from '../../core/ui/useRowActions';
import type { DetailKind } from './detailLogic';
import { shareUrl, shareVideo } from './share';

/** Play / Play next / Add to queue / Save — what the page can do with this video. */
export function WatchActions({ item, kind }: { item: MediaItem; kind: DetailKind }): ReactNode {
  const controller = usePlayerController();
  const actions = useRowActions();
  const saved = actions.isSaved(item.videoId);
  const playable = kind === 'playable' || kind === 'live';
  return (
    <div className="flex flex-wrap gap-2">
      {playable ? (
        <Button
          variant="primary"
          icon="play"
          data-testid="play-button"
          onClick={() => controller.playNow([item])}
        >
          {kind === 'live' ? 'Watch live' : 'Play'}
        </Button>
      ) : null}
      {kind === 'playable' ? (
        <>
          <Button icon="next" onClick={() => actions.playNext(item)}>
            Play next
          </Button>
          <Button icon="queue" onClick={() => actions.enqueue(item)}>
            Add to queue
          </Button>
        </>
      ) : null}
      <Button icon={saved ? 'check' : 'saved'} aria-pressed={saved} onClick={() => actions.toggleSaved(item)}>
        {saved ? 'Saved' : 'Save for later'}
      </Button>
      <Button icon="share" onClick={() => void shareVideo(item.title, shareUrl(item.videoId))}>
        Share
      </Button>
    </div>
  );
}
