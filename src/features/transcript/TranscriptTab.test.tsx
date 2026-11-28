import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { toasts } from '../../core/ui/toast';
import { mediaItem } from '../../test/items';
import { CAPTION_TRACKS, jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { TranscriptSection } from './TranscriptSection';
import { TranscriptTab } from './TranscriptTab';

const item = mediaItem('v1', { duration: 30 });

describe('TranscriptTab', () => {
  it('lists the cues of the best track with their start times', async () => {
    const fetchStub = stubPipedFetch();
    renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    expect(screen.getByText('Loading transcript…')).toBeInTheDocument();
    expect(await screen.findByText('Welcome to the pipe demo clip.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('button', { name: /The sponsor segment/ })).toBeInTheDocument();
    expect(fetchStub.mock.calls.map((c) => String(c[0]))).toEqual([CAPTION_TRACKS[0]?.url]);
  });
  it('highlights the cue under the playhead and seeks when a cue is tapped', async () => {
    stubPipedFetch();
    const { controller, engine, flush } = renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    await screen.findByText('Welcome to the pipe demo clip.');
    expect(screen.queryByRole('button', { current: true })).toBeNull();
    await act(async () => {
      controller.playNow([item]);
      await flush();
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 10, duration: 30 });
    });
    expect(screen.getByRole('button', { current: true })).toHaveTextContent(
      'The sponsor segment was five to nine.',
    );
    await userEvent.click(screen.getByRole('button', { name: /Tap a line to jump/ }));
    expect(controller.state.get().currentTime).toBe(15);
    expect(screen.getByRole('button', { current: true })).toHaveTextContent('Tap a line to jump');
  });
  it('starts the item first when another one is playing', async () => {
    stubPipedFetch();
    const { controller, engine, flush } = renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    await act(async () => {
      controller.playNow([mediaItem('other')]);
      await flush();
    });
    await userEvent.click(await screen.findByRole('button', { name: /That is the end/ }));
    expect(controller.state.get().queue.items[0]?.videoId).toBe('v1');
    await act(async () => {
      await flush();
      await new Promise((r) => window.setTimeout(r, 0));
    });
    expect(engine.calls).toContain('seek:22');
  });
  it('filters lines as you type and says when nothing matches', async () => {
    stubPipedFetch();
    renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    await screen.findByText('Welcome to the pipe demo clip.');
    await userEvent.type(screen.getByLabelText('Find in transcript'), 'end');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('That is the end of the transcript.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Find in transcript'), 'zzz');
    expect(screen.getByText('No lines match.')).toBeInTheDocument();
  });
  it('copies the whole transcript and toasts', async () => {
    stubPipedFetch();
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    await screen.findByText('Welcome to the pipe demo clip.');
    await userEvent.click(screen.getByRole('button', { name: 'Copy transcript' }));
    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(/^Welcome to the pipe demo clip\. These colour bars .* transcript\.$/),
    );
    expect(toasts.state.get()).toMatchObject({ kind: 'shown', message: 'Transcript copied' });
  });
  it('says so when the browser refuses the clipboard', async () => {
    stubPipedFetch();
    const writeText = vi.fn(async () => {
      throw new DOMException('denied', 'NotAllowedError');
    });
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    renderApp(<TranscriptTab subtitles={CAPTION_TRACKS} item={item} />);
    await screen.findByText('Welcome to the pipe demo clip.');
    await userEvent.click(screen.getByRole('button', { name: 'Copy transcript' }));
    await waitFor(() =>
      expect(toasts.state.get()).toMatchObject({ kind: 'shown', message: 'Couldn’t copy the transcript' }),
    );
  });
  it('says so when there is no track, when the track fails and when it is empty', async () => {
    stubPipedFetch((url) => {
      if (url.pathname.endsWith('/broken.ttml')) return jsonResponse({ error: 'nope' }, 500);
      if (url.pathname.endsWith('/empty.ttml')) return new Response('<tt/>', { status: 200 });
      return undefined;
    });
    const { rerender } = renderApp(<TranscriptTab subtitles={[]} item={item} />);
    expect(screen.getByText('No transcript available from this instance.')).toBeInTheDocument();
    rerender(
      <TranscriptTab
        subtitles={[{ url: 'https://piped.fixture.test/broken.ttml', code: 'en' }]}
        item={item}
      />,
    );
    expect(await screen.findByText('No transcript available from this instance.')).toBeInTheDocument();
    rerender(
      <TranscriptTab
        subtitles={[{ url: 'https://piped.fixture.test/empty.ttml', code: 'en' }]}
        item={item}
      />,
    );
    expect(await screen.findByText('No transcript available from this instance.')).toBeInTheDocument();
  });
});

describe('TranscriptSection', () => {
  it('loads the transcript only once shown', async () => {
    const fetchStub = stubPipedFetch();
    renderApp(<TranscriptSection subtitles={CAPTION_TRACKS} item={item} />);
    expect(screen.getByRole('region', { name: 'Transcript' })).toBeInTheDocument();
    expect(fetchStub).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(await screen.findByText('Welcome to the pipe demo clip.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(screen.queryByText('Welcome to the pipe demo clip.')).toBeNull();
  });
});
