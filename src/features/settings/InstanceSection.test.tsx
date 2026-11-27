import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DEMO_INSTANCE } from '../../core/settings/settings';
import { FIXTURE_INSTANCE } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { InstanceSection } from './InstanceSection';

describe('InstanceSection', () => {
  it('saves a normalised URL only when it differs from the current one', async () => {
    const { settings } = renderApp(<InstanceSection />);
    expect(screen.queryByText(/^Current:/)).toBeNull();
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    const input = screen.getByRole('textbox', { name: 'Piped API URL' });
    await userEvent.clear(input);
    expect(save).toBeDisabled();
    expect(screen.getByText(`Current: ${FIXTURE_INSTANCE}`)).toBeInTheDocument();
    await userEvent.type(input, 'pipedapi.example.org/');
    expect(save).toBeEnabled();
    await userEvent.click(save);
    expect(settings.get().instance).toBe('https://pipedapi.example.org');
    expect(input).toHaveValue('https://pipedapi.example.org');
    expect(screen.queryByText(/^Current:/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });
  it('switches to the demo library and clears back to setup', async () => {
    const { settings } = renderApp(<InstanceSection />);
    await userEvent.click(screen.getByRole('button', { name: 'Use demo library' }));
    expect(settings.get().instance).toBe(DEMO_INSTANCE);
    expect(screen.getByRole('textbox', { name: 'Piped API URL' })).toHaveValue(DEMO_INSTANCE);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(settings.get().instance).toBe('');
    expect(screen.getByText('No instance chosen.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
  });
});
