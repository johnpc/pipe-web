import { useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { usePlayer } from '../../../core/player/react/usePlayer';
import { Icon } from '../../../core/ui/Icon';
import { useCaptions } from '../../captions/useCaptions';
import { useNativeCaptionTrack } from '../../captions/useNativeCaptionTrack';
import type { FullscreenApi } from '../useFullscreen';
import { CaptionLayer } from './CaptionLayer';
import { OverlayBar } from './OverlayBar';
import { useOverlayControls } from './useOverlayControls';

const CENTRE = 'absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full';

/** The big glyph in the middle: a play button when stopped, a spinner while the engine catches up. */
function Centre({
  buffering,
  playing,
  onPlay,
}: {
  buffering: boolean;
  playing: boolean;
  onPlay: () => void;
}): ReactNode {
  if (buffering)
    return (
      <span className={`${CENTRE} pointer-events-none`} data-testid="overlay-buffering">
        <span className="h-14 w-14 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      </span>
    );
  if (playing) return null;
  return (
    <button
      type="button"
      aria-label="Play"
      data-testid="overlay-play"
      className={`${CENTRE} bg-black/60 text-white hover:bg-black/75`}
      onClick={(e) => {
        e.stopPropagation();
        onPlay();
      }}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <Icon name="play" size={34} filled />
    </button>
  );
}

/** Controls drawn over the picture: tap/hover reveals them, they retire while playing (YouTube's rhythm). */
export function PlayerOverlay({
  fullscreen,
  title,
}: {
  fullscreen: FullscreenApi;
  title?: string;
}): ReactNode {
  const { controller, isPlaying, isBuffering } = usePlayer();
  const overlay = useOverlayControls(isPlaying);
  const captions = useCaptions();
  useNativeCaptionTrack(controller.element, captions.cues, captions.on);
  const pointerType = useRef('mouse');
  const onPointerDown = (e: PointerEvent): void => {
    pointerType.current = e.pointerType;
  };
  // A touch tap flips the controls; a mouse click plays or pauses, like YouTube.
  const onClick = (): void =>
    pointerType.current === 'touch' ? overlay.tap() : controller.togglePlayPause();
  const onDoubleClick = (e: MouseEvent): void => {
    e.preventDefault();
    if (fullscreen.supported) fullscreen.toggle();
  };
  const visible = overlay.visible || !isPlaying;
  return (
    <div
      className="absolute inset-0 flex flex-col justify-between"
      data-testid="player-overlay"
      data-controls={visible ? 'shown' : 'hidden'}
      onPointerMove={overlay.activity}
      onPointerLeave={overlay.left}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <div
        className={`bg-gradient-to-b from-black/70 to-transparent px-4 pt-3 pb-8 text-sm font-medium text-white transition-opacity ${visible && title ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className="line-clamp-1">{title}</span>
      </div>
      <Centre buffering={isBuffering} playing={isPlaying} onPlay={() => controller.togglePlayPause()} />
      <CaptionLayer cue={captions.cue} raised={visible} />
      <div className={`transition-opacity ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <OverlayBar captions={captions} fullscreen={fullscreen} onPin={overlay.pin} onUnpin={overlay.unpin} />
      </div>
    </div>
  );
}
