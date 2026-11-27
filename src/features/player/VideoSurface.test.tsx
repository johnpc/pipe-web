import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { MediaMount } from './MediaMount';
import { VideoSurface } from './VideoSurface';

describe('MediaMount and VideoSurface', () => {
  it('keeps the engine element mounted and hands it to the surface in video mode', async () => {
    const { controller, engine, flush, rerender } = renderApp(
      <>
        <MediaMount />
        <VideoSurface className="extra" />
      </>,
    );
    const mount = screen.getByTestId('media-mount');
    expect(mount.contains(engine.element)).toBe(true);
    const surface = screen.getByTestId('video-surface');
    expect(surface).toHaveAttribute('data-mode', 'audio');
    expect(surface.className).toContain('extra');
    expect(surface.querySelector('img')).toBeNull();
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
    });
    expect(surface.querySelector('img')).toHaveAttribute('src', 'https://img.test/a.jpg');
    await act(async () => {
      controller.setVideoMode(true);
      await flush();
    });
    expect(surface).toHaveAttribute('data-mode', 'video');
    expect(surface.contains(engine.element)).toBe(true);
    expect(surface.querySelector('img')).toBeNull();
    rerender(<MediaMount />);
    expect(screen.getByTestId('media-mount').contains(engine.element)).toBe(true);
  });
  it('does not re-adopt an element that is already in the document', () => {
    const { engine } = renderApp(<MediaMount />);
    const { rerender } = renderApp(<MediaMount />, { engine });
    rerender(<MediaMount />);
    expect(document.querySelectorAll('video')).toHaveLength(1);
  });
});
