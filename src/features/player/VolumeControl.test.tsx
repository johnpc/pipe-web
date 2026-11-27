import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';
import { VolumeControl } from './VolumeControl';

describe('VolumeControl', () => {
  it('mutes, unmutes and sets the level', async () => {
    const { controller, engine } = renderApp(<VolumeControl />);
    await userEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(controller.state.get().muted).toBe(true);
    expect(screen.getByRole('button', { name: 'Unmute' })).toBeInTheDocument();
    expect(screen.getByLabelText('Volume')).toHaveValue('0');
    fireEvent.change(screen.getByLabelText('Volume'), { target: { value: '0.5' } });
    expect(controller.state.get()).toMatchObject({ volume: 0.5, muted: false });
    expect(engine.calls).toContain('volume:0.5');
  });
});
