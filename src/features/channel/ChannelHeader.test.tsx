import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fixtures } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { ChannelHeader } from './ChannelHeader';

describe('ChannelHeader', () => {
  it('shows the channel and toggles Follow in the library', async () => {
    const { library } = renderApp(<ChannelHeader channel={fixtures.channel} />);
    expect(screen.getByRole('heading', { name: 'MrBeast' })).toBeInTheDocument();
    expect(screen.getByText(/SUBSCRIBE FOR A COOKIE/)).toBeInTheDocument();
    expect(screen.queryByText(/subscribers/)).toBeNull();
    const follow = screen.getByTestId('follow-button');
    expect(follow).toHaveTextContent('Follow');
    await userEvent.click(follow);
    expect(library.following.get()).toEqual([
      { id: fixtures.channel.id, name: 'MrBeast', thumbnail: fixtures.channel.avatarUrl },
    ]);
    expect(screen.getByTestId('follow-button')).toHaveTextContent('Following');
    expect(screen.getByTestId('follow-button')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByTestId('follow-button'));
    expect(library.following.get()).toEqual([]);
  });
  it('shows banner and subscriber count when the instance provides them', () => {
    const { container } = renderApp(
      <ChannelHeader
        channel={{
          ...fixtures.channel,
          bannerUrl: 'https://img.test/banner.jpg',
          subscriberCount: 15_300,
          description: null,
        }}
      />,
    );
    expect(container.querySelector('img[src="https://img.test/banner.jpg"]')).not.toBeNull();
    expect(screen.getByText('15.3K subscribers')).toBeInTheDocument();
    expect(screen.queryByText(/SUBSCRIBE FOR A COOKIE/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
  });
  it('clamps the description as plain text and expands it to rich text on More', async () => {
    renderApp(
      <ChannelHeader
        channel={{ ...fixtures.channel, description: 'Visit https://example.org\nline 2\nline 3\nline 4' }}
      />,
    );
    const clamped = screen.getByText(/Visit https:\/\/example.org/);
    expect(clamped.tagName).toBe('P');
    expect(clamped).toHaveClass('line-clamp-3');
    expect(screen.queryByRole('link', { name: 'https://example.org' })).toBeNull();
    const more = screen.getByRole('button', { name: 'More' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    expect(screen.getByRole('link', { name: 'https://example.org' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Less' }));
    expect(screen.getByText(/Visit https:\/\/example.org/).tagName).toBe('P');
  });
  it('needs no toggle for a short description', () => {
    renderApp(<ChannelHeader channel={{ ...fixtures.channel, description: 'Short.' }} />);
    expect(screen.getByText('Short.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
  });
});
