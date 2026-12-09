import type { ReactNode } from 'react';
import { formatTime } from '../../../core/format/time';
import { hasNext } from '../../../core/player/domain/queue';
import { usePlayer } from '../../../core/player/react/usePlayer';
import { IconButton } from '../../../core/ui/Button';
import { useMediaQuery } from '../../../core/ui/useMediaQuery';
import type { Captions } from '../../captions/useCaptions';
import { SeekBar } from '../Scrubber';
import type { FullscreenApi } from '../useFullscreen';
import { usePictureInPicture } from '../usePictureInPicture';
import { useScrub } from '../useScrub';
import { CaptionControls, OVERLAY_BUTTON, OverlayVolume, SpeedControl } from './OverlayMenus';

export interface OverlayBarProps {
  captions: Captions;
  fullscreen: FullscreenApi;
  onPin: () => void;
  onUnpin: () => void;
}

function Clock({ value, duration, live }: { value: number; duration: number; live: boolean }): ReactNode {
  return (
    <span className="px-1 text-xs text-white tabular-nums" data-testid="overlay-clock">
      {live ? 'LIVE' : `${formatTime(value)} / ${formatTime(duration)}`}
    </span>
  );
}

/** Captions, speed, picture-in-picture and full screen: the right-hand cluster. */
function ViewControls({ captions, fullscreen }: Pick<OverlayBarProps, 'captions' | 'fullscreen'>): ReactNode {
  const { controller, snapshot } = usePlayer();
  const pip = usePictureInPicture(controller.element);
  return (
    <>
      <CaptionControls captions={captions} />
      <SpeedControl />
      {pip.supported && snapshot.videoMode ? (
        <IconButton
          icon="pip"
          label={pip.active ? 'Exit PiP' : 'Picture in Picture'}
          size={20}
          className={OVERLAY_BUTTON}
          onClick={pip.toggle}
        />
      ) : null}
      {fullscreen.supported ? (
        <IconButton
          icon={fullscreen.active ? 'collapse' : 'expand'}
          label={fullscreen.active ? 'Exit full screen' : 'Full screen'}
          size={20}
          className={OVERLAY_BUTTON}
          onClick={fullscreen.toggle}
        />
      ) : null}
    </>
  );
}

/** YouTube's bottom bar: seek, play/pause, next, volume, clock · captions, speed, PiP, full screen. */
export function OverlayBar({ captions, fullscreen, onPin, onUnpin }: OverlayBarProps): ReactNode {
  const { controller, snapshot, isPlaying } = usePlayer();
  const scrub = useScrub();
  const finePointer = useMediaQuery('(pointer: fine)');
  return (
    <div
      className="flex flex-col bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2 pt-6 pb-1"
      data-testid="overlay-bar"
      style={{ ['--scrub-track' as string]: 'rgba(255,255,255,0.35)' }}
      onPointerEnter={onPin}
      onPointerLeave={onUnpin}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <SeekBar scrub={scrub} className="!h-5" />
      <div className="flex items-center gap-0.5">
        <IconButton
          icon={isPlaying ? 'pause' : 'play'}
          label={isPlaying ? 'Pause' : 'Play'}
          filled
          className={OVERLAY_BUTTON}
          data-testid="overlay-play-pause"
          onClick={() => controller.togglePlayPause()}
        />
        {hasNext(snapshot.queue) ? (
          <IconButton
            icon="next"
            label="Next"
            filled
            className={OVERLAY_BUTTON}
            onClick={() => controller.next()}
          />
        ) : null}
        <OverlayVolume slider={finePointer} />
        <Clock value={scrub.value} duration={scrub.duration} live={scrub.live} />
        <span className="flex-1" />
        <ViewControls captions={captions} fullscreen={fullscreen} />
      </div>
    </div>
  );
}
