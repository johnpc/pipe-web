import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, IconButton } from './Button';

describe('Button', () => {
  it('renders a button with text, an icon and a click handler', async () => {
    const onClick = vi.fn();
    render(
      <Button icon="play" variant="primary" onClick={onClick}>
        Play
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Play' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.querySelector('svg')).not.toBeNull();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it('is a plain text button by default and honours disabled', () => {
    render(<Button disabled>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button.querySelector('svg')).toBeNull();
  });
  it('can submit a form', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Go</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('IconButton', () => {
  it('is labelled for assistive tech and hover', async () => {
    const onClick = vi.fn();
    render(<IconButton icon="close" label="Close" filled onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('title', 'Close');
    expect(button.querySelector('svg')).toHaveAttribute('fill', 'currentColor');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });
  it('draws an outline icon unless filled', () => {
    render(<IconButton icon="more" label="More" size={16} />);
    const svg = screen.getByRole('button', { name: 'More' }).querySelector('svg');
    expect(svg).toHaveAttribute('fill', 'none');
    expect(svg).toHaveAttribute('width', '16');
  });
});
