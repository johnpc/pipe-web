import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mediaItem } from '../../../test/items';
import { renderApp, type RenderedApp } from '../../../test/render';
import { CAPTION_TRACKS, fixtures, jsonResponse, stubPipedFetch } from '../../../test/pipedFetch';
import { MediaMount } from '../MediaMount';
import { VideoSurface } from '../VideoSurface';
import { HIDE_AFTER_MS } from './overlayControls';

async function playing(app: RenderedApp): Promise<void> {
  await act(async () => {
    app.controller.playNow([mediaItem('a')], 0, { videoMode: true });
    await app.flush();
    app.engine.emit({ type: 'playing' });
    app.engine.emit({ type: 'time', currentTime: 10, duration: 300 });
  });
}

describe('PlayerOverlay', () => {
  // The fixture stream gains the two caption tracks the fake server attaches; the English TTML is served from fixtures.
  beforeEach(() => {
    stubPipedFetch((url) =>
      /^\/streams\//.test(url.pathname)
        ? jsonResponse({ ...fixtures.streams, subtitles: CAPTION_TRACKS })
        : undefined,
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('draws the control bar over the picture with the clock, speed, mute and full screen', async () => {
    const app = renderApp(
      <>
        <MediaMount />
        <VideoSurface title="Title a" />
      </>,
    );
    expect(screen.queryByTestId('player-overlay')).toBeNull();
    await playing(app);
    expect(screen.getByTestId('overlay-clock')).toHaveTextContent('0:10 / 5:00');
    expect(screen.getByText('Title a')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Speed' }), '1.5');
    expect(app.controller.state.get().rate).toBe(1.5);
    await userEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(app.controller.state.get().muted).toBe(true);
    await userEvent.click(screen.getByTestId('overlay-play-pause'));
    expect(app.controller.state.get().lifecycle.phase.kind).toBe('paused');
  });
  it('a mouse click on the picture pauses; a touch tap only flips the controls', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const app = renderApp(<VideoSurface />);
    await playing(app);
    const overlay = screen.getByTestId('player-overlay');
    expect(overlay).toHaveAttribute('data-controls', 'shown');
    await act(async () => {
      vi.advanceTimersByTime(HIDE_AFTER_MS + 50);
    });
    expect(overlay).toHaveAttribute('data-controls', 'hidden');
    fireEvent.pointerDown(overlay, { pointerType: 'touch' });
    fireEvent.click(overlay);
    expect(overlay).toHaveAttribute('data-controls', 'shown');
    expect(app.controller.state.get().lifecycle.phase.kind).toBe('playing');
    fireEvent.pointerDown(overlay, { pointerType: 'mouse' });
    fireEvent.click(overlay);
    expect(app.controller.state.get().lifecycle.phase.kind).toBe('paused');
    fireEvent.pointerLeave(overlay);
    expect(overlay).toHaveAttribute('data-controls', 'shown');
    vi.useRealTimers();
  });
  it('turns captions on from the CC button, shows the live cue and remembers the language', async () => {
    const app = renderApp(<VideoSurface />);
    await playing(app);
    const cc = await screen.findByTestId('captions-toggle');
    expect(cc).toBeEnabled();
    await userEvent.click(cc);
    expect(await screen.findByTestId('caption-cue')).toHaveTextContent(
      'The sponsor segment was five to nine.',
    );
    act(() => app.engine.emit({ type: 'time', currentTime: 23, duration: 300 }));
    expect(screen.getByTestId('caption-cue')).toHaveTextContent('That is the end of the transcript.');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Caption language' }), 'es');
    expect(app.settings.get()).toMatchObject({ captionsOn: true, captionLanguage: 'es' });
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Caption language' }), '');
    expect(app.settings.get().captionsOn).toBe(false);
    expect(screen.queryByTestId('caption-cue')).toBeNull();
  });
  it('double-click asks for full screen on the surface', async () => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
    const app = renderApp(<VideoSurface />);
    await playing(app);
    const request = vi.fn(async () => undefined);
    screen.getByTestId('video-surface').requestFullscreen = request;
    fireEvent.doubleClick(screen.getByTestId('player-overlay'));
    expect(request).toHaveBeenCalledTimes(1);
    Object.defineProperty(document, 'fullscreenEnabled', { value: undefined, configurable: true });
  });
});
