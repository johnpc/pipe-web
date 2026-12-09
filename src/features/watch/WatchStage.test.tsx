import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { stubPipedFetch } from '../../test/pipedFetch';
import { setViewportWidth } from '../../test/matchMedia';
import { MediaMount } from '../player/MediaMount';
import { stage } from '../player/stage';
import { WatchStage } from './WatchStage';

const item = mediaItem('gar4U3n-ILY');

afterEach(() => stage.set({ kind: 'none' }));

describe('WatchStage', () => {
  it('claims the stage, starts the video in video mode and hosts the picture', async () => {
    setViewportWidth(1440);
    const { controller, engine, flush } = renderApp(
      <>
        <MediaMount />
        <WatchStage item={item} kind="playable" startAt={null} listId={null} />
      </>,
    );
    expect(stage.get()).toEqual({ kind: 'watch', videoId: 'gar4U3n-ILY' });
    await act(flush);
    const s = controller.state.get();
    expect(s.queue.items.map((i) => i.videoId)).toEqual(['gar4U3n-ILY']);
    expect(s.videoMode).toBe(true);
    expect(engine.loads[0]?.options.startAt).toBe(0);
    const surface = screen.getByTestId('video-surface');
    expect(screen.getByTestId('watch-stage')).toHaveAttribute('data-host', 'stage');
    expect(surface.contains(engine.element)).toBe(true);
    expect(screen.getByTestId('overlay-bar')).toBeInTheDocument();
  });
  it('starts at the deep-linked time inside the deep-linked playlist', async () => {
    setViewportWidth(1440);
    stubPipedFetch();
    const { controller, engine, flush } = renderApp(
      <WatchStage item={mediaItem('6Zy5VLcEbZc')} kind="playable" startAt={42} listId="PLx" />,
    );
    await screen.findByTestId('video-surface');
    await act(flush);
    const s = controller.state.get();
    expect(s.queue.items.map((i) => i.videoId)).toEqual(['gar4U3n-ILY', '6Zy5VLcEbZc', 'zRtGL0-5rg4']);
    expect(s.queue.index).toBe(1);
    expect(engine.loads[0]?.options.startAt).toBe(42);
  });
  it('shows a poster for a premiere and does not start anything', async () => {
    const { controller, flush } = renderApp(
      <WatchStage item={item} kind="premiere" startAt={null} listId={null} />,
    );
    await act(flush);
    expect(screen.getByTestId('watch-poster')).toBeInTheDocument();
    expect(screen.queryByTestId('play-button')).toBeNull();
    expect(controller.state.get().queue.index).toBe(-1);
  });
  it('switches an already-playing audio item to its picture', async () => {
    setViewportWidth(1440);
    const { controller, engine, flush, rerender } = renderApp(<p>elsewhere</p>);
    await act(async () => {
      controller.playNow([item]);
      await flush();
      engine.emit({ type: 'playing' });
    });
    expect(controller.state.get().videoMode).toBe(false);
    rerender(<WatchStage item={item} kind="playable" startAt={null} listId={null} />);
    await act(flush);
    expect(controller.state.get().videoMode).toBe(true);
    expect(engine.loads).toHaveLength(2);
  });
  it('leaves a paused (or restored) session alone until the viewer presses play', async () => {
    setViewportWidth(1440);
    const { controller, engine, flush, rerender } = renderApp(<p>elsewhere</p>);
    await act(async () => {
      controller.playNow([item]);
      await flush();
      engine.emit({ type: 'playing' });
      controller.pause();
    });
    rerender(<WatchStage item={item} kind="playable" startAt={null} listId={null} />);
    await act(flush);
    expect(controller.state.get().videoMode).toBe(false);
    expect(controller.state.get().lifecycle.phase.kind).toBe('paused');
    expect(engine.loads).toHaveLength(1);
  });
  it('falls back to the poster once playback stops, and its play button starts the video again', async () => {
    setViewportWidth(1440);
    const { controller, flush } = renderApp(
      <WatchStage item={item} kind="playable" startAt={null} listId={null} />,
    );
    await act(flush);
    expect(screen.getByTestId('watch-stage')).toHaveAttribute('data-host', 'stage');
    act(() => controller.stop());
    expect(screen.getByTestId('watch-stage')).toHaveAttribute('data-host', 'column');
    await userEvent.click(screen.getByTestId('play-button'));
    await act(flush);
    expect(controller.state.get().queue.items[0]?.videoId).toBe('gar4U3n-ILY');
    expect(controller.state.get().videoMode).toBe(true);
  });
});
