import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('boots every provider and lands on the instance setup when none is chosen', () => {
    render(<App />);
    expect(screen.getByTestId('instance-setup')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Choose a Piped instance' })).toBeInTheDocument();
    expect(screen.getByTestId('app-root')).toBeInTheDocument();
  });
});
