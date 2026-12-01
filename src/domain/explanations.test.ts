import { expect, test } from 'bun:test';
import { dimensionalShadow, functions, quadras, stackInQuadra, type Quadra } from './geometry';
import { axisInterpretations } from './explanations';

test('Ne–T composes its primary and shadow interpretations from the axes', () => {
  const stack = stackInQuadra('Alpha', 'N');
  expect(axisInterpretations(stack.attitudes)).toEqual([
    { axis: 'Si–Ne', text: 'Perception branches outward through patterns and possibilities, grounded in sensory experience.' },
    { axis: 'Ti–Fe', text: 'Judgment branches outward through values and relationships, grounded in logical reasoning.' },
  ]);
  expect(axisInterpretations(dimensionalShadow(stack).attitudes)).toEqual([
    { axis: 'Ni–Se', text: 'Perception branches outward through sensory experience, grounded in patterns and possibilities.' },
    { axis: 'Fi–Te', text: 'Judgment branches outward through logical reasoning, grounded in values and relationships.' },
  ]);
});

test('each axis has the same interpretation regardless of its type or position', () => {
  const texts = new Map<string, string>();
  for (const quadra of Object.keys(quadras) as Quadra[]) for (const dominant of functions) {
    const stack = stackInQuadra(quadra, dominant);
    for (const configuration of [stack, dimensionalShadow(stack)]) for (const item of axisInterpretations(configuration.attitudes)) {
      if (texts.has(item.axis)) expect(item.text).toBe(texts.get(item.axis));
      texts.set(item.axis, item.text);
    }
  }
  expect(texts.size).toBe(4);
});
