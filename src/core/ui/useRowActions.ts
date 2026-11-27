// The per-item actions every list offers (pipe's MediaContextMenu): play,
// play next, add to queue, save for later. One hook so rows stay render-only.
import { useCallback } from 'react';
import { useLibrary } from '../library/libraryContext';
import { toggleById } from '../library/listOps';
import type { MediaItem } from '../library/models';
import { usePlayerController } from '../player/react/playerContext';
import { useStore } from '../store/useStore';

export interface RowActions {
  play(item: MediaItem): void;
  playNext(item: MediaItem): void;
  enqueue(item: MediaItem): void;
  toggleSaved(item: MediaItem): void;
  isSaved(videoId: string): boolean;
}

export function useRowActions(): RowActions {
  const controller = usePlayerController();
  const { saved } = useLibrary();
  const savedList = useStore(saved);
  return {
    play: useCallback((item: MediaItem) => controller.playNow([item]), [controller]),
    playNext: useCallback((item: MediaItem) => controller.playNext(item), [controller]),
    enqueue: useCallback((item: MediaItem) => controller.enqueue(item), [controller]),
    toggleSaved: useCallback(
      (item: MediaItem) => saved.set((l) => toggleById(l, item, (i) => i.videoId)),
      [saved],
    ),
    isSaved: useCallback((id: string) => savedList.some((i) => i.videoId === id), [savedList]),
  };
}
