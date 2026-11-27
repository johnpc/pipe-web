import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sheet } from './Sheet';

describe('Sheet', () => {
  it('renders nothing while closed', () => {
    render(
      <Sheet open={false} onClose={() => undefined} title="T">
        body
      </Sheet>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('shows a labelled dialog that closes from its button, the backdrop and Escape', async () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Options" testId="opts">
        <p>body</p>
      </Sheet>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Options' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('data-testid', 'opts');
    expect(screen.getByText('body')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await userEvent.click(screen.getByTestId('sheet-backdrop'));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(3);
  });
  it('ignores other keys and has no header without a title', async () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} size="full">
        content
      </Sheet>,
    );
    await userEvent.keyboard('a');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.getByRole('dialog').className).toContain('inset-0');
  });
  it('stops listening for Escape once closed', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Sheet open onClose={onClose}>
        x
      </Sheet>,
    );
    rerender(
      <Sheet open={false} onClose={onClose}>
        x
      </Sheet>,
    );
    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });
});
