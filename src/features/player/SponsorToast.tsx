import { useEffect, type ReactNode } from 'react';
import { describeCategory } from '../../core/player/domain/sponsorSkip';
import { usePlayer } from '../../core/player/react/usePlayer';
import { toasts } from '../../core/ui/toast';

/** Turns a SponsorBlock skip into a "Skipped sponsor" toast, then clears the skip. */
export function SponsorToast(): ReactNode {
  const { controller, snapshot } = usePlayer();
  const skip = snapshot.lastSkip;
  useEffect(() => {
    if (!skip) return;
    toasts.show(`Skipped ${describeCategory(skip.category)}`);
    controller.clearSkipToast();
  }, [skip, controller]);
  return null;
}
