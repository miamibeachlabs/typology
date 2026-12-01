export const functions = ['N', 'S', 'T', 'F'] as const;
export type FunctionName = typeof functions[number];
export const facultyNames: Record<FunctionName, string> = { N: 'intuition', S: 'sensation', T: 'thinking', F: 'feeling' };
export type Attitude = 'i' | 'e';
export type Configuration = Record<FunctionName, Attitude>;
export const toggle = (attitude: Attitude): Attitude => attitude === 'i' ? 'e' : 'i';

export const opposite: Record<FunctionName, FunctionName> = { N: 'S', S: 'N', T: 'F', F: 'T' };
export const neighbors = (name: FunctionName): FunctionName[] =>
  functions.filter(other => other !== name && other !== opposite[name]);

export const quadras = {
  Alpha: ['T', 'S'],
  Beta: ['T', 'N'],
  Gamma: ['N', 'F'],
  Delta: ['S', 'F'],
} as const satisfies Record<string, readonly FunctionName[]>;
export type Quadra = keyof typeof quadras;
export const shadowQuadra: Record<Quadra, Quadra> = { Alpha: 'Gamma', Beta: 'Delta', Gamma: 'Alpha', Delta: 'Beta' };

export type Stack = [FunctionName, FunctionName, FunctionName, FunctionName];
export function canonicalStack(dominant: FunctionName, secondary: FunctionName, attitude: Attitude): { order: Stack; attitudes: Configuration } {
  if (!neighbors(dominant).includes(secondary)) throw new Error('Secondary must be a judging/perceiving counterpart');
  const order: Stack = [dominant, secondary, opposite[secondary], opposite[dominant]];
  const attitudes = Object.fromEntries(order.map((name, index) => [name, index === 0 || index === 2 ? attitude : toggle(attitude)])) as Configuration;
  return { order, attitudes };
}

export function stackInQuadra(quadra: Quadra, dominant: FunctionName) {
  const subjects: readonly FunctionName[] = quadras[quadra];
  const attitude: Attitude = subjects.includes(dominant) ? 'i' : 'e';
  const secondary = neighbors(dominant).find(name => subjects.includes(name) !== subjects.includes(dominant));
  if (!secondary) throw new Error('Quadra has no compatible secondary');
  return canonicalStack(dominant, secondary, attitude);
}

// The 4D shadow function is the reflection of the primary's secondary.
export function dimensionalShadow(stack: { order: Stack; attitudes: Configuration }) {
  const [dominant, secondary] = stack.order;
  return canonicalStack(secondary, dominant, toggle(stack.attitudes[secondary]));
}

export function typeLabel(stack: { order: Stack; attitudes: Configuration }, shadow = false): string {
  const [dominant, secondary] = stack.order;
  const perception = [dominant, secondary].find(name => name === 'N' || name === 'S')!;
  const judgment = [dominant, secondary].find(name => name === 'T' || name === 'F')!;
  const orientation = (name: FunctionName) => shadow ? toggle(stack.attitudes[name]) : stack.attitudes[name];
  return `${orientation(dominant).toUpperCase()}${perception}${judgment}${orientation(judgment) === 'e' ? 'J' : 'P'}`;
}
