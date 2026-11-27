import { expect, test } from 'bun:test';
import { canonicalStack, functions, neighbors, opposite } from './geometry';

test('canonical stack follows dominant and auxiliary axes', () => {
  expect(canonicalStack('N', 'T', 'e')).toEqual({ order: ['N', 'T', 'F', 'S'], attitudes: { N: 'e', T: 'i', F: 'e', S: 'i' } });
  expect(canonicalStack('N', 'T', 'i').attitudes).toEqual({ N: 'i', T: 'e', F: 'i', S: 'e' });
  for (const dominant of functions) for (const secondary of neighbors(dominant)) {
    const stack = canonicalStack(dominant, secondary, 'e');
    expect(stack.order).toEqual([dominant, secondary, opposite[secondary], opposite[dominant]]);
    expect(new Set(stack.order).size).toBe(4);
  }
  expect(() => canonicalStack('N', 'S', 'e')).toThrow();
});
