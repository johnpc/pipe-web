import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Thumb } from './Thumb';

describe('Thumb', () => {
  it('shows the picture with a duration badge', () => {
    render(<Thumb src="https://img.test/a.jpg" alt="Art" duration={125} />);
    expect(screen.getByRole('img', { name: 'Art' })).toHaveAttribute('src', 'https://img.test/a.jpg');
    expect(screen.getByText('2:05')).toBeInTheDocument();
  });
  it('shows LIVE instead of a duration for live items', () => {
    render(<Thumb src="x" isLive duration={-1} />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });
  it('omits the badge for unknown durations and the image for an empty source', () => {
    const { container } = render(<Thumb src="" duration={0} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe('');
  });
  it('draws a progress bar capped at 100%', () => {
    const { container, rerender } = render(<Thumb src="x" progress={0.5} />);
    const bar = container.querySelector('.bg-accent');
    expect(bar).toHaveStyle({ width: '50%' });
    rerender(<Thumb src="x" progress={1.4} />);
    expect(container.querySelector('.bg-accent')).toHaveStyle({ width: '100%' });
    rerender(<Thumb src="x" progress={0} />);
    expect(container.querySelector('.bg-accent')).toBeNull();
  });
  it('can be a round avatar', () => {
    const { container } = render(<Thumb src="x" round />);
    expect(container.firstElementChild?.className).toContain('rounded-full');
  });
});
