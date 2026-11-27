import type { ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { IconButton } from '../../core/ui/Button';

/** Mute + level, for pointer-driven layouts (phones use the hardware rocker). */
export function VolumeControl(): ReactNode {
  const { controller, snapshot } = usePlayer();
  const level = snapshot.muted ? 0 : snapshot.volume;
  return (
    <div className="flex items-center gap-1 rounded-full border border-line pr-3" data-testid="volume">
      <IconButton
        icon={snapshot.muted || snapshot.volume === 0 ? 'volumeOff' : 'volume'}
        label={snapshot.muted ? 'Unmute' : 'Mute'}
        size={18}
        className="!h-9 !w-9"
        onClick={() => controller.setMuted(!snapshot.muted)}
      />
      <input
        type="range"
        className="scrubber !h-5 w-24"
        aria-label="Volume"
        min={0}
        max={1}
        step={0.05}
        value={level}
        style={{ ['--scrub' as string]: `${level * 100}%` }}
        onChange={(e) => {
          controller.setVolume(Number(e.target.value));
          if (snapshot.muted) controller.setMuted(false);
        }}
      />
    </div>
  );
}
