import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { jsonResponse, stubPipedFetch } from '../../test/pipedFetch';
import { renderApp } from '../../test/render';
import { Comments } from './Comments';

describe('Comments', () => {
  it('loads the thread only once opened', async () => {
    const fetchStub = stubPipedFetch();
    renderApp(<Comments videoId="v1" />);
    expect(fetchStub).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    const authors = await screen.findAllByText('@MrBeast', { selector: 'span' });
    expect(authors[0]?.parentElement).toHaveTextContent('@MrBeast · Pinned · 5 years ago');
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getByText('♥ 245K')).toBeInTheDocument();
    expect(screen.getByText(/Subscribe or you/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(screen.queryByRole('list')).toBeNull();
  });
  it('says comments are off for a disabled thread or a failed fetch', async () => {
    stubPipedFetch((url) =>
      url.pathname.startsWith('/comments/off') ? jsonResponse({ comments: [], disabled: true }) : undefined,
    );
    const { rerender } = renderApp(<Comments videoId="off" />);
    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(await screen.findByText('Comments are turned off for this video.')).toBeInTheDocument();
    stubPipedFetch(() => jsonResponse({ error: 'nope' }, 500));
    rerender(<Comments videoId="broken" />);
    expect(await screen.findByText('Comments are turned off for this video.')).toBeInTheDocument();
  });
});
