import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mediaItem } from '../../test/items';
import { fixtures } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { Chapters } from './Chapters';

const chapters = fixtures.streams.chapters ?? [];
const item = mediaItem('v1', { duration: 2104 });

describe('Chapters', () => {
  it('renders nothing without chapters', () => {
    renderApp(<Chapters chapters={[]} item={item} />);
    expect(screen.queryByTestId('chapters')).toBeNull();
  });
  it('starts the item at the chapter when it is not playing', async () => {
    const { controller, engine, flush } = renderApp(<Chapters chapters={chapters} item={item} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('2:00')).toBeInTheDocument();
    expect(screen.queryByRole('button', { current: true })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Main Part/ }));
    expect(controller.state.get().queue.items[0]?.videoId).toBe('v1');
    await act(async () => {
      await flush();
      await new Promise((r) => window.setTimeout(r, 0));
    });
    expect(engine.calls).toContain('seek:120');
  });
  it('seeks within the playing item and highlights the current chapter', async () => {
    const { controller, engine, flush } = renderApp(<Chapters chapters={chapters} item={item} />);
    await act(async () => {
      controller.playNow([item]);
      await flush();
      engine.emit({ type: 'playing' });
      engine.emit({ type: 'time', currentTime: 130, duration: 2104 });
    });
    expect(screen.getByRole('button', { current: true })).toHaveTextContent('Main Part');
    await userEvent.click(screen.getByRole('button', { name: /Conclusion/ }));
    expect(controller.state.get().currentTime).toBe(600);
    expect(screen.getByRole('button', { current: true })).toHaveTextContent('Conclusion');
  });
});
