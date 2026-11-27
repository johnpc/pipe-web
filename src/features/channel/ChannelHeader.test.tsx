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
  });
});
