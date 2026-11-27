import { describe, expect, it } from 'vitest';
import { createQueryClient } from './queryClient';

describe('createQueryClient', () => {
  it('retries once and never on window focus', () => {
    const q = createQueryClient().getDefaultOptions().queries;
    expect(q?.retry).toBe(1);
    expect(q?.refetchOnWindowFocus).toBe(false);
    expect(q?.staleTime).toBe(60_000);
  });
});
