export const functions = ['N', 'S', 'T', 'F'] as const;
export type FunctionName = typeof functions[number];
export type Attitude = 'i' | 'e';
export type Configuration = Record<FunctionName, Attitude>;
export const toggle = (attitude: Attitude): Attitude => attitude === 'i' ? 'e' : 'i';

export const opposite: Record<FunctionName, FunctionName> = { N: 'S', S: 'N', T: 'F', F: 'T' };
export const neighbors = (name: FunctionName): FunctionName[] =>
  functions.filter(other => other !== name && other !== opposite[name]);

export type Stack = [FunctionName, FunctionName, FunctionName, FunctionName];
export function canonicalStack(dominant: FunctionName, secondary: FunctionName, attitude: Attitude): { order: Stack; attitudes: Configuration } {
  if (!neighbors(dominant).includes(secondary)) throw new Error('Secondary must be a judging/perceiving counterpart');
  const order: Stack = [dominant, secondary, opposite[secondary], opposite[dominant]];
  const attitudes = Object.fromEntries(order.map((name, index) => [name, index === 0 || index === 2 ? attitude : toggle(attitude)])) as Configuration;
  return { order, attitudes };
}
