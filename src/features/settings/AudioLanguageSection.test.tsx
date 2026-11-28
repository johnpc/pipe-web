import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';
import { AudioLanguageSection } from './AudioLanguageSection';

describe('AudioLanguageSection', () => {
  it('shows English by default and saves the chosen language', async () => {
    const { settings } = renderApp(<AudioLanguageSection />);
    const select = screen.getByRole('combobox', { name: 'Preferred audio language' });
    expect(select).toHaveValue('en');
    const labels = screen.getAllByRole('option').map((o) => o.textContent);
    expect(labels.slice(0, 3)).toEqual(['English', 'Original', 'Arabic']);
    expect(labels).toContain('Spanish');
    await userEvent.selectOptions(select, 'es');
    expect(settings.get().audioLanguage).toBe('es');
    expect(select).toHaveValue('es');
    await userEvent.selectOptions(select, 'original');
    expect(settings.get().audioLanguage).toBe('original');
  });
});
