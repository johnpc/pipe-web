import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mediaItem } from '../../test/items';
import { renderApp } from '../../test/render';
import { PlayerOptions } from './PlayerOptions';

describe('PlayerOptions', () => {
  it('switches audio/video, speed and the sleep timer on the controller', async () => {
    const { controller, engine } = renderApp(<PlayerOptions />);
    expect(screen.getByRole('button', { name: 'Audio' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Video' }));
    expect(controller.state.get().videoMode).toBe(true);
    expect(screen.getByRole('button', { name: 'Video' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Playback speed' }), '1.5');
    expect(controller.state.get().rate).toBe(1.5);
    expect(engine.calls).toContain('rate:1.5');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sleep timer' }), '-1');
    expect(controller.state.get().sleep.kind).toBe('end-of-item');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sleep timer' }), '30');
    expect(controller.state.get().sleep.kind).toBe('until');
    expect(screen.getByRole('option', { name: /min left/ })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sleep timer' }), '0');
    expect(controller.state.get().sleep.kind).toBe('off');
  });
  it('keeps the picture-in-picture slot, enabled only when supported and video is showing', async () => {
    const { controller, engine, flush } = renderApp(<PlayerOptions />);
    expect(screen.getByRole('button', { name: /Picture in Picture/ })).toBeDisabled();
    const request = vi.fn(async () => undefined);
    Object.assign(engine.element, { requestPictureInPicture: request });
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
      controller.setVideoMode(true);
      await flush();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Picture in Picture' }));
    expect(request).toHaveBeenCalledTimes(1);
    act(() => {
      engine.element.dispatchEvent(new Event('enterpictureinpicture'));
    });
    expect(screen.getByRole('button', { name: 'Exit PiP' })).toBeInTheDocument();
  });
  it("offers the item's audio languages only when there is a choice and switches the track", async () => {
    const { controller, engine, flush } = renderApp(<PlayerOptions />);
    expect(screen.queryByRole('combobox', { name: 'Audio language' })).toBeNull();
    await act(async () => {
      controller.playNow([mediaItem('a')]);
      await flush();
    });
    const select = screen.getByRole('combobox', { name: 'Audio language' });
    expect(select).toHaveValue('en');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(
      expect.arrayContaining(['Original', 'English', 'Spanish']),
    );
    await userEvent.selectOptions(select, 'es');
    await act(flush);
    expect(engine.loads.at(-1)?.source.url).toContain('lang=es');
    expect(screen.getByRole('combobox', { name: 'Audio language' })).toHaveValue('es');
  });
});
