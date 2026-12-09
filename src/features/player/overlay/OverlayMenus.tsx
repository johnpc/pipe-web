import type { ReactNode } from 'react';
import { PLAYBACK_RATES } from '../../../core/settings/settings';
import { usePlayer } from '../../../core/player/react/usePlayer';
import { IconButton } from '../../../core/ui/Button';
import type { Captions } from '../../captions/useCaptions';
import { VolumeSlider } from '../VolumeControl';
import { muteIcon } from '../volumeIcon';
import { OverlaySelect } from './OverlaySelect';

export const OVERLAY_BUTTON = '!h-9 !w-9 !text-white hover:!bg-white/15';

/** CC toggles the viewer's preferred track; the language picker appears when the video offers several. */
export function CaptionControls({ captions }: { captions: Captions }): ReactNode {
  const none = captions.choices.length === 0;
  return (
    <>
      <IconButton
        icon="captions"
        label={captions.on ? 'Captions off' : 'Captions'}
        size={20}
        aria-pressed={captions.on}
        disabled={none}
        title={none ? 'No captions for this video' : undefined}
        className={`${OVERLAY_BUTTON} ${captions.on ? 'underline decoration-2 underline-offset-4' : ''}`}
        data-testid="captions-toggle"
        onClick={captions.toggle}
      />
      {captions.choices.length > 1 ? (
        <OverlaySelect
          aria-label="Caption language"
          value={captions.on ? captions.language : ''}
          onChange={(e) => captions.choose(e.target.value)}
        >
          <option value="">Captions off</option>
          {captions.choices.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </OverlaySelect>
      ) : null}
    </>
  );
}

export function SpeedControl(): ReactNode {
  const { controller, snapshot } = usePlayer();
  return (
    <OverlaySelect
      aria-label="Speed"
      value={snapshot.rate}
      onChange={(e) => controller.setRate(Number(e.target.value))}
    >
      {PLAYBACK_RATES.map((r) => (
        <option key={r} value={r}>
          {r}×
        </option>
      ))}
    </OverlaySelect>
  );
}

/** Mute button, plus the level slider where a pointer can drag it. */
export function OverlayVolume({ slider }: { slider: boolean }): ReactNode {
  const { controller, snapshot } = usePlayer();
  return (
    <div className="flex items-center" data-testid="overlay-volume">
      <IconButton
        icon={muteIcon(snapshot)}
        label={snapshot.muted ? 'Unmute' : 'Mute'}
        size={20}
        className={OVERLAY_BUTTON}
        onClick={() => controller.setMuted(!snapshot.muted)}
      />
      {slider ? <VolumeSlider className="w-20" /> : null}
    </div>
  );
}
