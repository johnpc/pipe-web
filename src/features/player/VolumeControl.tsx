import type { ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { IconButton } from '../../core/ui/Button';
import { muteIcon } from './volumeIcon';

/** The level slider; dragging it while muted unmutes (what every player does). */
export function VolumeSlider({ className = 'w-24' }: { className?: string }): ReactNode {
  const { controller, snapshot } = usePlayer();
  const level = snapshot.muted ? 0 : snapshot.volume;
  return (
    <input
      type="range"
      className={`scrubber !h-5 ${className}`}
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
  );
}

/** Mute + level, for pointer-driven layouts (phones use the hardware rocker). */
export function VolumeControl(): ReactNode {
  const { controller, snapshot } = usePlayer();
  return (
    <div className="flex items-center gap-1 rounded-full border border-line pr-3" data-testid="volume">
      <IconButton
        icon={muteIcon(snapshot)}
        label={snapshot.muted ? 'Unmute' : 'Mute'}
        size={18}
        className="!h-9 !w-9"
        onClick={() => controller.setMuted(!snapshot.muted)}
      />
      <VolumeSlider />
    </div>
  );
}
