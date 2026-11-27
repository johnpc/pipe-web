import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBox } from './SearchBox';

describe('SearchBox', () => {
  it('reports typing, submit, clear and picked suggestions', async () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    const onPick = vi.fn();
    const { rerender } = render(
      <SearchBox value="" onChange={onChange} onSubmit={onSubmit} suggestions={[]} onPick={onPick} />,
    );
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    expect(screen.queryByTestId('suggestions')).toBeNull();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'c');
    expect(onChange).toHaveBeenCalledWith('c');
    rerender(
      <SearchBox
        value="cat"
        onChange={onChange}
        onSubmit={onSubmit}
        suggestions={['cats', 'catalog']}
        onPick={onPick}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'catalog' }));
    expect(onPick).toHaveBeenCalledWith('catalog');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onChange).toHaveBeenLastCalledWith('');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), '{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
