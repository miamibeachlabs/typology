import { expect, test } from 'bun:test';
import { canonicalStack, functions, neighbors, opposite, project, projectStack } from './geometry';

test('canonical stack follows dominant and auxiliary axes', () => {
  expect(canonicalStack('N', 'T', 'e')).toEqual({ order: ['N', 'T', 'F', 'S'], attitudes: { N: 'e', T: 'i', F: 'e', S: 'i' } });
  expect(canonicalStack('N', 'T', 'i').attitudes).toEqual({ N: 'i', T: 'e', F: 'i', S: 'e' });
  for (const dominant of functions) for (const secondary of neighbors(dominant)) {
    const stack = canonicalStack(dominant, secondary, 'e');
    expect(stack.order).toEqual([dominant, secondary, opposite[secondary], opposite[dominant]]);
    expect(new Set(stack.order).size).toBe(4);
    for (const angle of [0, 45, 90, 180, 270]) {
      const points = project(stack.attitudes, angle);
      for (const name of functions) expect(points[name][1] < 160).toBe(stack.attitudes[name] === 'e');
    }
  }
  expect(() => canonicalStack('N', 'S', 'e')).toThrow();
});

test('the default view keeps the same role positions for every canonical stack', () => {
  const reference = canonicalStack('N', 'T', 'e');
  const expected = projectStack(reference.order, reference.attitudes, 251);
  for (const dominant of functions) for (const secondary of neighbors(dominant)) for (const attitude of ['i', 'e'] as const) {
    const stack = canonicalStack(dominant, secondary, attitude);
    const points = projectStack(stack.order, stack.attitudes, 251);
    for (let i = 0; i < 4; i++) expect(points[stack.order[i]]).toEqual(expected[reference.order[i]]);
    expect(points[dominant][0]).toBeGreaterThan(points[secondary][0]);
  }
});
