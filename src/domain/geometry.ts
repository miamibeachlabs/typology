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

type Vector = [number, number, number];
const vertices: Record<FunctionName, Vector> = {
  N: [1, 1, 1], S: [-1, -1, 1], T: [-1, 1, -1], F: [1, -1, -1],
};
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = (v: Vector): Vector => { const length = Math.hypot(...v); return [v[0]/length, v[1]/length, v[2]/length]; };

// Orient a regular tetrahedron so each selected vertex is above the waterline.
// With all four on one side, the waterline moves outside the solid.
export function project(configuration: Configuration, angle: number): Record<FunctionName, [number, number, number]> {
  const above = functions.filter(name => configuration[name] === 'e');
  const up: Vector = above.length === 0 || above.length === 4 ? [0, 1, 0] : unit(above.reduce<Vector>((sum, name) => {
    const v = vertices[name]; return [sum[0] + v[0], sum[1] + v[1], sum[2] + v[2]];
  }, [0, 0, 0]));
  const reference: Vector = Math.abs(up[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
  const right = unit(cross(reference, up));
  const forward = cross(up, right);
  const a = angle * Math.PI / 180;
  const offset = above.length === 4 ? 1.3 : above.length === 0 ? -1.3 : 0;
  return Object.fromEntries(functions.map(name => {
    const v = vertices[name];
    const x = dot(v, right), z = dot(v, forward);
    const horizontal = x * Math.cos(a) - z * Math.sin(a);
    const depth = x * Math.sin(a) + z * Math.cos(a);
    const scale = 3.5 / (3.5 - depth * .35);
    return [name, [200 + 75 * horizontal * scale, 160 - 45 * (dot(v, up) + offset) * scale, depth]];
  })) as Record<FunctionName, [number, number, number]>;
}

// Use the dominant/secondary frame as the camera's reference, independent of
// which functions occupy those roles or which attitude the dominant has.
export function projectStack(order: Stack, configuration: Configuration, angle: number): Record<FunctionName, [number, number, number]> {
  const reference: Stack = ['N', 'T', 'F', 'S'];
  const reverse = configuration[order[0]] === 'i';
  const attitudes = Object.fromEntries(reference.map((name, index) => {
    const attitude = configuration[order[index]];
    return [name, reverse ? toggle(attitude) : attitude];
  })) as Configuration;
  const points = project(attitudes, angle);
  return Object.fromEntries(order.map((name, index) => [name, points[reference[index]]])) as Record<FunctionName, [number, number, number]>;
}
