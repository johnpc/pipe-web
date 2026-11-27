import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState, ErrorState, Skeleton } from './States';

describe('Skeleton', () => {
  it('announces loading with the requested number of rows', () => {
    render(<Skeleton rows={3} />);
    const list = screen.getByLabelText('Loading');
    expect(list).toHaveAttribute('aria-busy', 'true');
    expect(list.querySelectorAll('li')).toHaveLength(3);
  });
  it('defaults to six rows', () => {
    render(<Skeleton />);
    expect(screen.getByLabelText('Loading').querySelectorAll('li')).toHaveLength(6);
  });
});

describe('EmptyState', () => {
  it('shows title, body and an action', () => {
    render(<EmptyState icon="search" title="Nothing" body="Try again" action={<a href="/x">Go</a>} />);
    expect(screen.getByRole('heading', { name: 'Nothing' })).toBeInTheDocument();
    expect(screen.getByText('Try again')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go' })).toBeInTheDocument();
  });
  it('works with just a title', () => {
    render(<EmptyState icon="saved" title="Empty" />);
    expect(screen.getByRole('heading', { name: 'Empty' })).toBeInTheDocument();
    expect(screen.queryByRole('paragraph')).toBeNull();
  });
});

describe('ErrorState', () => {
  it('is an alert with an optional retry', async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Down" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Down');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it('omits retry when nothing can be retried', () => {
    render(<ErrorState message="Gone" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
