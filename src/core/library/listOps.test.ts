import { describe, expect, it } from 'vitest';
import { removeById, toggleById, upsertFront } from './listOps';

const id = (s: string): string => s;
describe('listOps', () => {
  it('upserts to the front without duplicates and caps', () => {
    expect(upsertFront(['a', 'b'], 'b', id)).toEqual(['b', 'a']);
    expect(upsertFront(['a', 'b'], 'c', id, 2)).toEqual(['c', 'a']);
  });
  it('removes and toggles', () => {
    expect(removeById(['a', 'b'], 'a', id)).toEqual(['b']);
    expect(toggleById(['a'], 'a', id)).toEqual([]);
    expect(toggleById(['a'], 'b', id)).toEqual(['b', 'a']);
  });
});
