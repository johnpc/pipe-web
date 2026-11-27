import type { UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router';
import { PipedError } from '../api/client';
import { AsyncScreen } from './AsyncScreen';

type Q = UseQueryResult<{ name: string }>;
const pending = { isPending: true, isError: false } as unknown as Q;
const refetch = vi.fn();
const failed = {
  isPending: false,
  isError: true,
  error: new PipedError('http', 'Gone', 404),
  refetch,
} as unknown as Q;
const ready = { isPending: false, isError: false, data: { name: 'Bob' } } as unknown as Q;

function mount(query: Q) {
  return render(
    <MemoryRouter initialEntries={['/prev', '/cur']} initialIndex={1}>
      <Routes>
        <Route path="/prev" element={<p>previous page</p>} />
        <Route
          path="/cur"
          element={
            <AsyncScreen query={query} title="Thing">
              {(data, back) => (
                <div>
                  {back}
                  <h2>{data.name}</h2>
                </div>
              )}
            </AsyncScreen>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AsyncScreen', () => {
  it('shows a skeleton under the title while loading', () => {
    mount(pending);
    expect(screen.getByRole('heading', { name: 'Thing' })).toBeInTheDocument();
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });
  it('shows the error with a retry', async () => {
    mount(failed);
    expect(screen.getByRole('alert')).toHaveTextContent('Gone');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalled();
  });
  it('hands data and a back control to the child; back goes to the previous page', async () => {
    mount(ready);
    expect(screen.getByRole('heading', { name: 'Bob' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('previous page')).toBeInTheDocument();
  });
});
