import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { stubOfflineFetch, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { TrendingSection } from './TrendingSection';

describe('TrendingSection', () => {
  it('lists the trending videos for the region and can be hidden', async () => {
    const fetchStub = stubPipedFetch();
    renderApp(<TrendingSection />, { settings: { trendingRegion: 'GB' } });
    const section = screen.getByRole('region', { name: 'Trending' });
    expect(within(section).getByLabelText('Loading')).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Trending videos' });
    expect(within(list).getAllByTestId('video-row')).toHaveLength(5);
    expect(within(list).getAllByText('LIVE')).toHaveLength(5);
    expect(String(fetchStub.mock.calls[0]?.[0])).toContain('/trending?region=GB');
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(screen.queryByRole('list', { name: 'Trending videos' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Show' })).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.getByRole('list', { name: 'Trending videos' })).toBeInTheDocument();
  });
  it('shows the error and retries', async () => {
    stubOfflineFetch();
    renderApp(<TrendingSection />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach piped.fixture.test');
    stubPipedFetch();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('list', { name: 'Trending videos' })).toBeInTheDocument();
  });
});
