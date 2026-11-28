import type { ReactNode } from 'react';
import { PLAYBACK_RATES } from '../../core/settings/settings';
import { SLEEP_CHOICES, sleepLabel } from '../../core/player/domain/sleepTimer';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Icon } from '../../core/ui/Icon';
import { Select } from '../../core/ui/Select';
import { useLayout } from '../../core/ui/useMediaQuery';
import { AudioLanguageSelect } from './AudioLanguageSelect';
import { useFullscreen } from './useFullscreen';
import { usePictureInPicture } from './usePictureInPicture';
import { VolumeControl } from './VolumeControl';

/** Audio/video, speed, sleep timer, language and picture-in-picture — pipe's player mode controls. */
export function PlayerOptions(): ReactNode {
  const { controller, snapshot } = usePlayer();
  const pip = usePictureInPicture(controller.element);
  const fullscreen = useFullscreen(controller.element);
  const desktop = useLayout() === 'desktop';
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-sm" data-testid="player-options">
      <div
        role="group"
        aria-label="Playback mode"
        className="flex overflow-hidden rounded-full border border-line"
      >
        {[
          { video: false, label: 'Audio', icon: 'audio' as const },
          { video: true, label: 'Video', icon: 'video' as const },
        ].map((m) => (
          <button
            key={m.label}
            type="button"
            aria-pressed={snapshot.videoMode === m.video}
            className={`flex items-center gap-1.5 px-3 py-1.5 ${snapshot.videoMode === m.video ? 'bg-accent text-on-accent' : 'hover:bg-surface-2'}`}
            onClick={() => controller.setVideoMode(m.video)}
          >
            <Icon name={m.icon} size={16} />
            {m.label}
          </button>
        ))}
      </div>
      <Select
        aria-label="Playback speed"
        value={snapshot.rate}
        onChange={(e) => controller.setRate(Number(e.target.value))}
      >
        {PLAYBACK_RATES.map((r) => (
          <option key={r} value={r}>
            Speed {r}×
          </option>
        ))}
      </Select>
      <Select
        aria-label="Sleep timer"
        value={snapshot.sleep.kind === 'off' ? 0 : snapshot.sleep.kind === 'end-of-item' ? -1 : 'running'}
        onChange={(e) => controller.setSleep(Number(e.target.value))}
      >
        {snapshot.sleep.kind === 'until' ? (
          <option value="running">Sleep: {sleepLabel(snapshot.sleep)}</option>
        ) : null}
        {SLEEP_CHOICES.map((c) => (
          <option key={c.minutes} value={c.minutes}>
            Sleep: {c.label}
          </option>
        ))}
      </Select>
      <AudioLanguageSelect />
      <button
        type="button"
        className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 hover:bg-surface-2 disabled:opacity-40"
        onClick={pip.toggle}
        disabled={!pip.supported || !snapshot.videoMode}
        title={pip.supported ? undefined : 'Picture in Picture is not available in this browser'}
      >
        <Icon name="pip" size={16} />
        {pip.active ? 'Exit PiP' : 'Picture in Picture'}
      </button>
      <button
        type="button"
        className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 hover:bg-surface-2 disabled:opacity-40"
        onClick={fullscreen.toggle}
        disabled={!fullscreen.supported || !snapshot.videoMode}
      >
        <Icon name={fullscreen.active ? 'collapse' : 'expand'} size={16} />
        {fullscreen.active ? 'Exit full screen' : 'Full screen'}
      </button>
      {desktop ? <VolumeControl /> : null}
    </div>
  );
}
