import { useEffect, useRef, type ReactNode } from 'react';
import { usePlayer } from '../../core/player/react/usePlayer';

/**
 * Home for the engine's single <video> while nothing shows video: keeps it in the
 * document (Safari needs that for background audio) so playback survives
 * navigation. VideoSurface adopts the same node when video is visible.
 */
export function MediaMount(): ReactNode {
  const { controller } = usePlayer();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = controller.element;
    const h = host.current;
    if (h && !el.isConnected) h.appendChild(el);
  }, [controller]);
  return <div ref={host} className="hidden" data-testid="media-mount" />;
}
