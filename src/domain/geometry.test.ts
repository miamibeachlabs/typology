import { expect, test } from 'bun:test';
import { canonicalStack, functions, neighbors, opposite, quadras, shadowQuadra, stackInQuadra, typeLabel, type Quadra } from './geometry';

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

test('type and shadow labels follow the stack', () => {
  const entp = stackInQuadra('Alpha', 'N');
  expect(typeLabel(entp)).toBe('ENTP');
  expect(typeLabel(entp, true)).toBe('INTJ');
  const types = new Set<string>();
  for (const quadra of Object.keys(quadras) as Quadra[]) for (const dominant of functions) {
    const stack = stackInQuadra(quadra, dominant);
    expect(typeLabel(stack, true)).toBe(typeLabel(stackInQuadra(shadowQuadra[quadra], dominant)));
    types.add(typeLabel(stack));
  }
  expect(types.size).toBe(16);
});

test('quadra and dominant determine all sixteen canonical stacks', () => {
  const stacks = new Set<string>();
  for (const quadra of Object.keys(quadras) as Quadra[]) for (const dominant of functions) {
    const { order, attitudes } = stackInQuadra(quadra, dominant);
    const subjects: readonly string[] = quadras[quadra];
    for (const name of functions) expect(attitudes[name]).toBe(subjects.includes(name) ? 'i' : 'e');
    expect(neighbors(dominant)).toContain(order[1]);
    expect(attitudes[order[1]]).not.toBe(attitudes[dominant]);
    stacks.add(order.map(name => name + attitudes[name]).join(' '));
  }
  expect(stacks.size).toBe(16);
  expect(stackInQuadra('Alpha', 'N').order).toEqual(['N', 'T', 'F', 'S']);
});
