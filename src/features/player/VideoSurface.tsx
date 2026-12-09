import { useEffect, useRef, type ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { Thumb } from '../../core/ui/Thumb';
import { PlayerOverlay } from './overlay/PlayerOverlay';
import { useFullscreen } from './useFullscreen';
import { showsArtwork } from './artwork';

export interface VideoSurfaceProps {
  className?: string;
  /** `video`: overlay controls only while the picture shows; `always`: the stage, where the surface is the player. */
  controls?: 'video' | 'always';
  /** Shown over the top of the picture while the controls are out (full screen, the stage). */
  title?: string;
}

/**
 * Where the picture shows: adopts the engine's <video> while video mode is on;
 * the artwork covers it until a frame can exist (audio mode, restored session, loading).
 */
export function VideoSurface({ className = '', controls = 'video', title }: VideoSurfaceProps): ReactNode {
  const { controller, snapshot, item } = usePlayer();
  const host = useRef<HTMLDivElement>(null);
  const video = snapshot.videoMode;
  useEffect(() => {
    const h = host.current;
    if (!h || !video) return;
    h.appendChild(controller.element);
    return (): void => {
      document.querySelector('[data-testid="media-mount"]')?.appendChild(controller.element);
    };
  }, [controller, video]);
  const artwork = showsArtwork(snapshot);
  const fullscreen = useFullscreen(controller.element);
  return (
    <div
      className={`video-surface relative overflow-hidden rounded-2xl bg-black ${className}`}
      data-testid="video-surface"
      data-mode={video ? 'video' : 'audio'}
      data-artwork={artwork ? 'shown' : 'hidden'}
    >
      <div ref={host} className={video ? 'absolute inset-0' : 'hidden'} />
      {artwork && item ? (
        <Thumb src={item.thumbnail} alt="" className="absolute inset-0 h-full w-full !rounded-2xl" eager />
      ) : null}
      {item && (video || controls === 'always') ? (
        <PlayerOverlay fullscreen={fullscreen} {...(title !== undefined ? { title } : {})} />
      ) : null}
    </div>
  );
}
