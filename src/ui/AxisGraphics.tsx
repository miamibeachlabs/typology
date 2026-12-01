import { axes } from '../domain/axes';
import { stackInQuadra, type FunctionName, type Quadra } from '../domain/geometry';

export const regions: { name: FunctionName; label: string; title: string; color: string }[] = [
  { name: 'T', label: 'Front left', title: 'Thinking', color: '#4285D4' },
  { name: 'N', label: 'Front right', title: 'Intuition', color: '#A3CE39' },
  { name: 'S', label: 'Back left', title: 'Sensation', color: '#C58A43' },
  { name: 'F', label: 'Back right', title: 'Feeling', color: '#E45353' },
];
export const color = (name: FunctionName) => regions.find(region => region.name === name)!.color;
export const crossPosition = (name: FunctionName) => ({ x: name === 'T' || name === 'S' ? 95 : 265, y: name === 'T' || name === 'N' ? 80 : 240 });

export function AxisRibbon({ axis, radius, shadow, id, rootWidth = 1, branchWidth = 24, opacity }: {
  axis: ReturnType<typeof axes>[number];
  radius: (faculty: FunctionName) => number;
  shadow: boolean;
  id: string;
  rootWidth?: number;
  branchWidth?: number;
  opacity?: number;
}) {
  const root = crossPosition(axis.root), branch = crossPosition(axis.branch);
  const dx = branch.x - root.x, dy = branch.y - root.y;
  const length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length;
  const start = { x: root.x + ux * radius(axis.root), y: root.y + uy * radius(axis.root) };
  const end = { x: branch.x - ux * radius(axis.branch), y: branch.y - uy * radius(axis.branch) };
  const point = (center: typeof start, width: number, side: number) => `${center.x - uy * width * side / 2},${center.y + ux * width * side / 2}`;
  const outline = [point(start, rootWidth, 1), point(end, branchWidth, 1), point(end, branchWidth, -1), point(start, rootWidth, -1)].join(' ');
  return <g>
    <defs>
      <linearGradient id={`${id}-gradient`} gradientUnits="userSpaceOnUse" x1={start.x} y1={start.y} x2={end.x} y2={end.y}>
        <stop offset="0" stop-color={color(axis.root)} /><stop offset="1" stop-color={color(axis.branch)} />
      </linearGradient>
      {shadow && <mask id={`${id}-dashes`} maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="320">
        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="white" stroke-width={branchWidth} stroke-dasharray="7 6" />
      </mask>}
    </defs>
    <polygon points={outline} fill={`url(#${id}-gradient)`} opacity={opacity ?? (shadow ? .48 : .72)} mask={shadow ? `url(#${id}-dashes)` : undefined} />
  </g>;
}

export function AxisGlyph({ values, id }: { values: ReturnType<typeof axes>[number][]; id: string }) {
  return <svg class="axis-glyph" viewBox="65 50 230 220" aria-hidden="true">
    {values.map(axis => <AxisRibbon axis={axis} radius={() => 0} shadow={false} id={`${id}-${axis.root}`} rootWidth={8} branchWidth={64} opacity={.95} />)}
  </svg>;
}
export function QuadraMark({ quadra, id, label = quadra }: { quadra: Quadra; id: string; label?: string }) {
  return <span class="quadra-mark"><span>{label}</span><AxisGlyph values={[...axes(stackInQuadra(quadra, 'N').attitudes)]} id={id} /></span>;
}
