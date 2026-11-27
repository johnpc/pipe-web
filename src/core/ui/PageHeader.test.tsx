import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { setViewportWidth } from '../../test/matchMedia';
import { renderApp } from '../../test/render';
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
    expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull();
  });
  it('links a top-level screen to Settings on phones only', async () => {
    setViewportWidth(390);
    renderApp(<PageHeader title="Feed" top />, { routes: { '/settings': <p>settings page</p> } });
    await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
    expect(screen.getByText('settings page')).toBeInTheDocument();
  });
  it('shows no gear on wide layouts (the sidebar has Settings) or on nested screens', () => {
    setViewportWidth(1024);
    const { rerender } = renderApp(<PageHeader title="Feed" top />);
    expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull();
    setViewportWidth(390);
    rerender(<PageHeader title="Video" />);
    expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull();
  });
});
