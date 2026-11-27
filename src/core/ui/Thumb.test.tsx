import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Thumb } from './Thumb';

const img = (): HTMLElement => screen.getByRole('presentation', { hidden: true });

describe('Thumb', () => {
  it('shows the picture with a duration badge', () => {
    render(<Thumb src="https://img.test/a.jpg" alt="Art" duration={125} />);
    expect(screen.getByRole('img', { name: 'Art' })).toHaveAttribute('src', 'https://img.test/a.jpg');
    expect(screen.getByText('2:05')).toBeInTheDocument();
  });
  it('shows LIVE, PREMIERE or Playing instead of a duration', () => {
    const { rerender } = render(<Thumb src="x" isLive duration={-1} />);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    rerender(<Thumb src="x" isPremiere duration={-1} />);
    expect(screen.getByText('PREMIERE')).toBeInTheDocument();
    expect(screen.queryByText('LIVE')).toBeNull();
    rerender(<Thumb src="x" isLive playing duration={300} />);
    expect(screen.getByText('Playing')).toBeInTheDocument();
    expect(screen.queryByText('5:00')).toBeNull();
  });
  it('omits the badge for unknown durations and the image for an empty source', () => {
    const { container } = render(<Thumb src="" duration={0} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe('');
    expect(screen.getByTestId('thumb-placeholder')).toHaveClass('opacity-100');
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
  it('loads hero artwork eagerly and rows lazily', () => {
    const { rerender } = render(<Thumb src="a.jpg" />);
    expect(img()).toHaveAttribute('loading', 'lazy');
    rerender(<Thumb src="a.jpg" eager />);
    expect(img()).toHaveAttribute('loading', 'eager');
  });
  it('fades the picture in over the placeholder once it loads, and starts over for a new source', () => {
    const { rerender } = render(<Thumb src="a.jpg" />);
    expect(img()).toHaveClass('opacity-0');
    fireEvent.load(img());
    expect(img()).toHaveClass('opacity-100');
    expect(screen.getByTestId('thumb-placeholder')).toHaveClass('opacity-0');
    rerender(<Thumb src="b.jpg" />);
    expect(img()).toHaveClass('opacity-0');
    expect(screen.getByTestId('thumb-placeholder')).toHaveClass('opacity-100');
  });
  it('keeps the placeholder when the picture fails', () => {
    render(<Thumb src="broken.jpg" />);
    fireEvent.error(img());
    expect(img()).toHaveClass('opacity-0');
    expect(screen.getByTestId('thumb-placeholder')).toHaveClass('opacity-100');
    fireEvent.load(img());
    expect(img()).toHaveClass('opacity-0');
  });
});
