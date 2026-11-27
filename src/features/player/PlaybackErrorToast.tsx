import { useEffect, type ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { toasts } from '../../core/ui/toast';

/** pipe's "Couldn't play <title> — <reason>" toast when an item gives up. */
export function PlaybackErrorToast(): ReactNode {
  const { snapshot, item } = usePlayer();
  const error = snapshot.lifecycle.phase.kind === 'failed' ? snapshot.error : null;
  const title = item?.title ?? '';
  useEffect(() => {
    if (error) toasts.show(`Couldn't play ${title} — ${error}`);
  }, [error, title]);
  return null;
}
