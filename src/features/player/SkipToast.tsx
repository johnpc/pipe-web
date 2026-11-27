import { useEffect, type ReactNode } from 'react';
import { describeCategory } from '../../core/player/domain/sponsorSkip';
import { usePlayer } from '../../core/player/react/usePlayer';

/** "Skipped sponsor" for a moment after SponsorBlock jumps. */
export function SkipToast(): ReactNode {
  const { controller, snapshot } = usePlayer();
  const skip = snapshot.lastSkip;
  useEffect(() => {
    if (!skip) return;
    const t = window.setTimeout(() => controller.clearSkipToast(), 2500);
    return (): void => window.clearTimeout(t);
  }, [skip, controller]);
  if (!skip) return null;
  return (
    <div
      role="status"
      data-testid="skip-toast"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center md:bottom-24"
    >
      <span className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg shadow-float">
        Skipped {describeCategory(skip.category)}
      </span>
    </div>
  );
}
