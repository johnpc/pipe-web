import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';
import { PlaybackSection } from './PlaybackSection';

describe('PlaybackSection', () => {
  it('writes mode, speed, SponsorBlock and region to settings', async () => {
    const { settings } = renderApp(<PlaybackSection />);
    expect(screen.getByRole('region', { name: 'Playback' })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Default playback mode' }), 'video');
    expect(settings.get().videoMode).toBe(true);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Default playback mode' }), 'audio');
    expect(settings.get().videoMode).toBe(false);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Default playback speed' }), '2');
    expect(settings.get().playbackRate).toBe(2);
    await userEvent.click(screen.getByRole('switch', { name: /SponsorBlock/ }));
    expect(settings.get().sponsorBlock).toBe(false);
    const region = screen.getByRole('textbox', { name: 'Trending region' });
    await userEvent.clear(region);
    await userEvent.type(region, 'de');
    expect(settings.get().trendingRegion).toBe('DE');
    expect(region).toHaveValue('DE');
  });
});
