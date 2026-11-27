import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';
import { BottomTabBar } from './BottomTabBar';
import { Sidebar } from './Sidebar';

describe('Sidebar', () => {
  it('lists the tabs plus Settings and marks the current one', async () => {
    renderApp(<Sidebar />, { route: '/saved/x' });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toHaveAttribute('data-testid', 'sidebar');
    expect(screen.getByRole('link', { name: 'Saved' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Feed' })).not.toHaveAttribute('aria-current');
    await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('link', { name: 'pipe' }));
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('BottomTabBar', () => {
  it('shows five tabs and highlights the active route', async () => {
    renderApp(<BottomTabBar />, { route: '/' });
    expect(screen.getByTestId('tab-bar').querySelectorAll('a')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('link', { name: 'Search' }));
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Feed' })).not.toHaveAttribute('aria-current');
  });
});
