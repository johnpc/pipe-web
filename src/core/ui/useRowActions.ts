// The per-item actions every list offers (pipe's MediaContextMenu): play,
// play next, add to queue, save for later. One hook so rows stay render-only.
import { useCallback, useMemo } from 'react';
import { useLibrary } from '../library/libraryContext';
import { toggleById } from '../library/listOps';
import type { MediaItem } from '../library/models';
import type { PlayerController } from '../player/controller/controller';
import { usePlayerController } from '../player/react/playerContext';
import { useStore } from '../store/useStore';
import { toasts } from './toast';

export interface RowActions {
  play(item: MediaItem): void;
  playNext(item: MediaItem): void;
  enqueue(item: MediaItem): void;
  toggleSaved(item: MediaItem): void;
  isSaved(videoId: string): boolean;
}

type QueueRowActions = Pick<RowActions, 'play' | 'playNext' | 'enqueue'>;

function queueActions(controller: PlayerController): QueueRowActions {
  return {
    play: (item) => controller.playNow([item]),
    playNext: (item) => {
      controller.playNext(item);
      toasts.show('Playing next');
    },
    enqueue: (item) => {
      controller.enqueue(item);
      toasts.show('Added to queue');
    },
  };
}

const idOf = (i: MediaItem): string => i.videoId;

export function useRowActions(): RowActions {
  const controller = usePlayerController();
  const { saved } = useLibrary();
  const savedList = useStore(saved);
  const queue = useMemo(() => queueActions(controller), [controller]);
  const isSaved = useCallback((id: string) => savedList.some((i) => i.videoId === id), [savedList]);
  const toggleSaved = useCallback(
    (item: MediaItem) => {
      toasts.show(isSaved(item.videoId) ? 'Removed from Saved' : 'Saved for later');
      saved.set((l) => toggleById(l, item, idOf));
    },
    [saved, isSaved],
  );
  return { ...queue, toggleSaved, isSaved };
}
