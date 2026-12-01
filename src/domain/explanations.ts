import { axes } from './axes';
import { type Configuration, type FunctionName } from './geometry';

// Shared meanings used to compose explanations, regardless of type or role.
export const facultyMeanings: Record<FunctionName, string> = {
  N: 'patterns and possibilities',
  S: 'sensory experience',
  T: 'logical reasoning',
  F: 'values and relationships',
};

export function axisInterpretations(attitudes: Configuration) {
  return axes(attitudes).map(axis => ({
    axis: axis.name,
    text: `${axis.operation} branches outward through ${facultyMeanings[axis.branch]}, grounded in ${facultyMeanings[axis.root]}.`,
  }));
}
