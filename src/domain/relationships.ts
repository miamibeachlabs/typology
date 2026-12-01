import { type Configuration, type Stack } from './geometry';
import { functionLabel, interpret } from './interpretation';

type ConfigurationStack = { order: Stack; attitudes: Configuration };
type Relationship = { name: string; firstRole?: string; secondRole?: string };

// Positions occupied by the second type's leading and creative functions
// in the first type's Model A. Directional roles are from the first type's view.
const relationships: Record<string, Relationship> = {
  '1,2': { name: 'Identity' },
  '5,6': { name: 'Duality' },
  '6,5': { name: 'Activation' },
  '2,1': { name: 'Mirror' },
  '6,7': { name: 'Benefit', firstRole: 'benefactor', secondRole: 'beneficiary' },
  '2,3': { name: 'Supervision', firstRole: 'supervisor', secondRole: 'supervisee' },
  '3,2': { name: 'Business' },
  '7,6': { name: 'Mirage' },
  '3,4': { name: 'Super-ego' },
  '7,8': { name: 'Contrary (extinguishment)' },
  '8,7': { name: 'Quasi-identical' },
  '4,3': { name: 'Conflict' },
  '8,5': { name: 'Benefit', firstRole: 'beneficiary', secondRole: 'benefactor' },
  '4,1': { name: 'Supervision', firstRole: 'supervisee', secondRole: 'supervisor' },
  '1,4': { name: 'Kindred' },
  '5,8': { name: 'Semi-dual' },
};

export function relationship(first: ConfigurationStack, second: ConfigurationStack): Relationship {
  const positions = interpret(first).modelA.map(position => functionLabel(position.function));
  const leading = interpret(second).primary.slice(0, 2).map(value => positions.indexOf(functionLabel(value)) + 1);
  const result = relationships[leading.join(',')];
  if (!result) throw new Error('Invalid Model A relationship');
  return result;
}
