import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchFilters } from './SearchFilters';

describe('SearchFilters', () => {
  it('marks the active filter and reports a pick', async () => {
    const onChange = vi.fn();
    render(<SearchFilters value="all" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Channels' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Channels' }));
    expect(onChange).toHaveBeenCalledWith('channels');
  });
});
