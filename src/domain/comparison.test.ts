import { expect, test } from 'bun:test';
import { compare } from './comparison';
import { dimensionalShadow, functions, quadras, stackInQuadra, type Quadra } from './geometry';
import { functionLabel } from './interpretation';

test('Ne–T and its dual share both axes but have complementary strengths', () => {
  const result = compare(stackInQuadra('Alpha', 'N'), stackInQuadra('Alpha', 'S'));
  expect(result.relationship.name).toBe('Duality');
  expect(result.axes.map(axis => [axis.first.name, axis.second.name, axis.shared])).toEqual([
    ['Si–Ne', 'Si–Ne', true], ['Ti–Fe', 'Ti–Fe', true],
  ]);
  expect(result.sharedPrimary.map(functionLabel)).toEqual(['Ne', 'Ti', 'Fe', 'Si']);
  expect(result.sharedStrong).toEqual([]);
  expect(result.sameClub).toBe(false);
  expect(result.positions.map(item => [functionLabel(item.function), item.first.position, item.second.position])).toEqual([
    ['Ne', 1, 5], ['Ti', 2, 6], ['Se', 3, 7], ['Fi', 4, 8],
    ['Si', 5, 1], ['Fe', 6, 2], ['Ni', 7, 3], ['Te', 8, 4],
  ]);
});

test('all comparisons preserve function identities and agree on shared axes', () => {
  const selections = (Object.keys(quadras) as Quadra[]).flatMap(quadra => functions.map(dominant => stackInQuadra(quadra, dominant)));
  for (const first of selections) for (const second of selections) {
    const result = compare(first, second);
    expect(result.positions).toHaveLength(8);
    expect(result.positions.every(item => functionLabel(item.first.function) === functionLabel(item.second.function))).toBe(true);
    expect(result.axes.map(axis => axis.shared)).toEqual(compare(second, first).axes.map(axis => axis.shared));
  }
  const reference = stackInQuadra('Alpha', 'N');
  const shadow = compare(reference, dimensionalShadow(reference));
  expect(shadow.relationship.name).toBe('Quasi-identical');
  expect(shadow.axes.map(axis => axis.shared)).toEqual([false, false]);
  expect(shadow.sameClub).toBe(true);
});
