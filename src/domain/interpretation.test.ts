import { expect, test } from 'bun:test';
import { dimensionalShadow, functions, quadras, stackInQuadra, type Quadra } from './geometry';
import { functionLabel, interpret, typeNames } from './interpretation';
import { axes } from './axes';

test('quadra axes and their reflections follow the selected orientations', () => {
  const expected = {
    Alpha: ['Si–Ne', 'Ti–Fe'],
    Beta: ['Ni–Se', 'Ti–Fe'],
    Gamma: ['Ni–Se', 'Fi–Te'],
    Delta: ['Si–Ne', 'Fi–Te'],
  };
  const descriptions: Record<string, string> = {
    'Ni–Se': 'Perception branching sensation rooted in intuition.',
    'Si–Ne': 'Perception branching intuition rooted in sensation.',
    'Ti–Fe': 'Judgment branching feeling rooted in thinking.',
    'Fi–Te': 'Judgment branching thinking rooted in feeling.',
  };
  for (const quadra of Object.keys(quadras) as Quadra[]) for (const dominant of functions) {
    const stack = stackInQuadra(quadra, dominant);
    const result = axes(stack.attitudes);
    expect(result.map(axis => axis.name)).toEqual(expected[quadra]);
    for (const axis of result) expect(axis.description).toBe(descriptions[axis.name]);
    const shadow = axes(dimensionalShadow(stack).attitudes);
    for (const [index, axis] of shadow.entries()) {
      expect(axis.root).toBe(result[index].branch);
      expect(axis.branch).toBe(result[index].root);
      expect(axis.description).toBe(descriptions[axis.name]);
    }
  }
});

test('Ne–Ti produces the discussed ENTP synthesis', () => {
  const result = interpret(stackInQuadra('Alpha', 'N'));
  expect(result.socionics).toBe('ILE');
  expect(typeNames(stackInQuadra('Alpha', 'N'))).toEqual(['Ne–T', 'ENTP', 'ILE', 'ENTp']);
  expect(typeNames(dimensionalShadow(stackInQuadra('Alpha', 'N')))).toEqual(['Te–N', 'ENTJ', 'LIE', 'ENTj']);
  expect(result.strategy).toBe('Explore reality using theories');
  expect(result.modelA.map(position => functionLabel(position.function))).toEqual(['Ne', 'Ti', 'Se', 'Fi', 'Si', 'Fe', 'Ni', 'Te']);
  expect(result.modelA.map(position => position.dimensions)).toEqual([4, 3, 2, 1, 1, 2, 3, 4]);
  expect(result.blocks.map(block => [block.block, block.activity.animal, block.activity.club])).toEqual([
    ['Ego', 'Consume', 'NT'], ['Super-Ego', 'Consume', 'SF'], ['Super-Id', 'Blast', 'SF'], ['Id', 'Blast', 'NT'],
  ]);
  expect(result.activities.map(a => `${a.shadow ? 'shadow' : 'primary'} ${a.animal} ${a.club}`).sort()).toEqual([
    'primary Blast SF', 'primary Consume NT', 'primary Play NF', 'primary Sleep ST',
    'shadow Blast NT', 'shadow Consume SF', 'shadow Play ST', 'shadow Sleep NF',
  ]);
});

test('all canonical selections produce eight distinct Model A functions and activities', () => {
  const codes = new Set<string>();
  for (const quadra of Object.keys(quadras) as Quadra[]) for (const dominant of functions) {
    const result = interpret(stackInQuadra(quadra, dominant));
    codes.add(result.socionics);
    expect(new Set(result.modelA.map(position => functionLabel(position.function))).size).toBe(8);
    expect(result.activities).toHaveLength(8);
    expect(result.blocks.map(block => block.block)).toEqual(['Ego', 'Super-Ego', 'Super-Id', 'Id']);
    const primary = result.primary.map(functionLabel);
    const dimensions = (labels: string[]) => labels.map(label => result.modelA.find(position => functionLabel(position.function) === label)!.dimensions);
    expect(dimensions(primary)).toEqual([4, 3, 2, 1]);
    expect(dimensions(primary.map(label => label[0] + (label[1] === 'e' ? 'i' : 'e')))).toEqual([3, 4, 1, 2]);
    const shadow = dimensionalShadow(stackInQuadra(quadra, dominant));
    expect(shadow.order.map(name => name + shadow.attitudes[name])).toEqual([1, 0, 3, 2].map(index => primary[index][0] + (primary[index][1] === 'e' ? 'i' : 'e')));
    expect(result.activities.filter(item => !item.shadow).map(item => item.animal).sort()).toEqual(['Blast', 'Consume', 'Play', 'Sleep']);
  }
  expect(codes.size).toBe(16);
});
