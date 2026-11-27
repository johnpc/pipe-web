import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('shows the title with a back control and trailing children', () => {
    render(
      <PageHeader title="Feed" back={<button type="button">Back</button>}>
        <span>extra</span>
      </PageHeader>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByText('extra')).toBeInTheDocument();
  });
});
