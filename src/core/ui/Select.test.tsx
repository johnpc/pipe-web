import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

describe('Select', () => {
  it('is a real labelled <select> with our own chevron', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select aria-label="Sort" value="a" onChange={onChange} className="extra">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>,
    );
    const select = screen.getByRole('combobox', { name: 'Sort' });
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveClass('appearance-none', 'min-h-11');
    expect(container.firstElementChild).toHaveClass('extra');
    expect(container.querySelector('svg')).not.toBeNull();
    await userEvent.selectOptions(select, 'b');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
