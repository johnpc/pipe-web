import { useEffect, useRef, type ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';
import { IconButton } from '../../core/ui/Button';
import { Thumb } from '../../core/ui/Thumb';
import { useFullscreen } from './useFullscreen';
import { showsArtwork } from './artwork';

/**
 * Where the picture shows: adopts the engine's <video> while video mode is on;
 * the artwork covers it until a frame can exist (audio mode, restored session, loading).
 */
export function VideoSurface({ className = '' }: { className?: string }): ReactNode {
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
      className={`relative overflow-hidden rounded-2xl bg-black ${className}`}
      data-testid="video-surface"
      data-mode={video ? 'video' : 'audio'}
      data-artwork={artwork ? 'shown' : 'hidden'}
      onDoubleClick={video && fullscreen.supported ? fullscreen.toggle : undefined}
    >
      <div ref={host} className={video ? 'absolute inset-0' : 'hidden'} />
      {artwork && item ? (
        <Thumb src={item.thumbnail} alt="" className="absolute inset-0 h-full w-full !rounded-2xl" eager />
      ) : null}
      {video && fullscreen.supported ? (
        <IconButton
          icon={fullscreen.active ? 'collapse' : 'expand'}
          label={fullscreen.active ? 'Exit full screen' : 'Full screen'}
          className="absolute right-2 bottom-2 !h-10 !w-10 bg-black/55 text-white hover:bg-black/75"
          onClick={fullscreen.toggle}
        />
      ) : null}
    </div>
  );
}
