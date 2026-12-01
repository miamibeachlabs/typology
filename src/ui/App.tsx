import { useState } from 'preact/hooks';
import { dimensionalShadow, quadras, shadowQuadra, stackInQuadra, toggle, type FunctionName, type Quadra } from '../domain/geometry';
import { interpret, typeNames } from '../domain/interpretation';
import { axes } from '../domain/axes';
import { relationship } from '../domain/relationships';
import { Insights } from './Insights';
import { MiamiBeachLabsBrand } from './MiamiBeachLabsBrand';

const regions: { name: FunctionName; label: string; title: string; color: string }[] = [
  { name: 'T', label: 'Front left', title: 'Thinking', color: '#4285D4' },
  { name: 'N', label: 'Front right', title: 'Intuition', color: '#A3CE39' },
  { name: 'S', label: 'Back left', title: 'Sensation', color: '#C58A43' },
  { name: 'F', label: 'Back right', title: 'Feeling', color: '#E45353' },
];
const color = (name: FunctionName) => regions.find(region => region.name === name)!.color;
const crossPosition = (name: FunctionName) => ({ x: name === 'T' || name === 'S' ? 95 : 265, y: name === 'T' || name === 'N' ? 80 : 240 });
const radii = [50, 34, 21, 14];

function AxisRibbon({ axis, radius, shadow, id, rootWidth = 1, branchWidth = 24, opacity }: {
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

function AxisGlyph({ values, id }: { values: ReturnType<typeof axes>[number][]; id: string }) {
  return <svg class="axis-glyph" viewBox="65 50 230 220" aria-hidden="true">
    {values.map(axis => <AxisRibbon axis={axis} radius={() => 0} shadow={false} id={`${id}-${axis.root}`} rootWidth={8} branchWidth={64} opacity={.95} />)}
  </svg>;
}
const brainShapes: Record<FunctionName, { path: string; x: number; y: number }> = {
  T: { path: 'M157 48 C148 42 137 47 130 51 C112 51 100 61 96 68 C82 73 76 83 75 92 C64 99 61 111 63 119 C54 130 55 141 58 148 C49 157 50 165 50 170 L157 170 Z', x: 106, y: 125 },
  N: { path: 'M163 48 C172 42 183 47 190 51 C208 51 220 61 224 68 C238 73 244 83 245 92 C256 99 259 111 257 119 C266 130 265 141 262 148 C271 157 270 165 270 170 L163 170 Z', x: 214, y: 125 },
  S: { path: 'M50 176 L157 176 L157 291 C155 303 143 305 133 301 C123 300 116 292 105 288 C89 282 78 275 70 262 C59 249 52 235 50 220 C47 206 45 189 50 176 Z', x: 105, y: 232 },
  F: { path: 'M270 176 L163 176 L163 291 C165 303 177 305 187 301 C197 300 204 292 215 288 C231 282 242 275 250 262 C261 249 268 235 270 220 C273 206 275 189 270 176 Z', x: 215, y: 232 },
};
const quadraDescriptions: Record<Quadra, string> = {
  Alpha: 'Subject on the left, object on the right: analytic and sequential inwardly, synthetic and holistic outwardly.',
  Beta: 'Subject at the front, object at the back: abstract inwardly, concrete and grounded outwardly.',
  Gamma: 'Subject on the right, object on the left: synthetic and holistic inwardly, analytic and sequential outwardly.',
  Delta: 'Subject at the back, object at the front: concrete and grounded inwardly, abstract outwardly.',
};

type CrossProps = {
  id: string;
  quadra: Quadra;
  dominant: FunctionName;
  onDominant: (name: FunctionName) => void;
  showBlocks: boolean;
  showAnimals: boolean;
  hideDescriptions: boolean;
};

function Cross({ id, quadra, dominant, onDominant, showBlocks, showAnimals, hideDescriptions }: CrossProps) {
  const canonical = stackInQuadra(quadra, dominant);
  const { blocks, modelA, activities } = interpret(canonical);
  const configuration = canonical.attitudes;

  return <div class="cross">
      {(['Primary', 'Shadow'] as const).map(layer => {
        const layerStack = layer === 'Shadow' ? dimensionalShadow(canonical) : canonical;
        const layerAxes = axes(layerStack.attitudes);
        const [leading, secondary] = layerStack.order;
        const [, ...otherNames] = typeNames(layerStack);
        const { strategy } = interpret(layerStack);
        const radius = (faculty: FunctionName) => {
          const attitude = layerStack.attitudes[faculty];
          const dimensions = modelA.find(position => position.function.faculty === faculty && position.function.attitude === attitude)!.dimensions;
          return radii[4 - dimensions];
        };
        const layerBlocks = blocks.filter(block => layer === 'Primary'
          ? block.block === 'Ego' || block.block === 'Super-Id'
          : block.block === 'Id' || block.block === 'Super-Ego');
        const groups = activities.filter(activity => activity.shadow === (layer === 'Shadow')).map(activity => ({
          ...activity,
          block: layerBlocks.find(block => block.activity.club === activity.club)?.block,
        }));
        return <div class={`cross-layer ${layer.toLowerCase()}`}>
        <p class="cross-layer-label">{layer} · <span style={{ color: color(leading) }}>{leading}{layerStack.attitudes[leading]}</span>–<span style={{ color: color(secondary) }}>{secondary}</span> {!hideDescriptions && <span class="cross-strategy">· {strategy}</span>}</p>
        <p class="cross-other-names" hidden={hideDescriptions}>Other names · {otherNames.join(' · ')}</p>
        <svg class="cross-diagram" viewBox="0 0 360 320" role={layer === 'Primary' ? 'group' : 'img'} aria-label={`${layer} complementary axes: ${canonical.order.map(name => name + (layer === 'Shadow' ? toggle(configuration[name]) : configuration[name])).join(', ')}`}>
          {groups.filter(group => showAnimals || (showBlocks && group.block) || group.block === 'Ego' || group.block === 'Id').map(group => {
            const [first, second] = group.pair.map(value => crossPosition(value.faculty));
            const emphasized = group.block === 'Ego' || group.block === 'Id';
            return <rect x={Math.min(first.x, second.x) - 55} y={Math.min(first.y, second.y) - 55} width={Math.abs(first.x - second.x) + 110} height={Math.abs(first.y - second.y) + 110} rx="48" fill="none" stroke={emphasized ? '#344e55' : '#aabbb5'} stroke-width={emphasized ? '2.5' : '1.5'} stroke-dasharray={layer === 'Shadow' ? '6 5' : undefined} />;
          })}
          {layerAxes.map(axis => <AxisRibbon axis={axis} radius={radius} shadow={layer === 'Shadow'} id={`${id}-${layer}-${axis.root}`} />)}
          {regions.map(({ name }) => {
            const x = name === 'T' || name === 'S' ? 95 : 265;
            const y = name === 'T' || name === 'N' ? 80 : 240;
            const orientation = layer === 'Shadow' ? toggle(configuration[name]) : configuration[name];
            const select = () => onDominant(name);
            return <g transform={`translate(${x} ${y})`} role={layer === 'Primary' ? 'button' : undefined} tabindex={layer === 'Primary' ? 0 : undefined} aria-label={layer === 'Primary' ? `Choose ${name}${orientation} as dominant` : undefined} aria-pressed={layer === 'Primary' ? dominant === name : undefined} class={layer === 'Primary' ? 'cross-choice' : undefined} onClick={layer === 'Primary' ? select : undefined} onKeyDown={layer === 'Primary' ? event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } } : undefined}>
              {layer === 'Primary' && <circle class="cross-hit" r="31" fill="transparent" />}
              <circle r={radius(name)} fill={orientation === 'i' ? '#fffdf8' : layer === 'Shadow' ? `color-mix(in srgb, ${color(name)} 45%, white)` : color(name)} stroke={color(name)} stroke-opacity={layer === 'Shadow' ? '.65' : '1'} stroke-width="3" stroke-dasharray={layer === 'Shadow' ? '6 4' : undefined} />
              <text text-anchor="middle" dy=".35em" fill="#152c35" font-weight="bold" font-size="16">{name}{orientation}</text>
            </g>;
          })}
          {groups.filter(group => showAnimals || (showBlocks && group.block)).map(group => {
            const [first, second] = group.pair.map(value => crossPosition(value.faculty));
            const x = (first.x + second.x) / 2;
            const y = (first.y + second.y) / 2;
            const block = showBlocks && group.block;
            return <text class="pair-label" x={x} y={y} text-anchor="middle" dominant-baseline="middle">
              {block && <tspan class="block-name" x={x} y={y - (showAnimals ? 16 : 0)}>{block}</tspan>}
              {showAnimals && <><tspan class="animal-name" x={x} y={y - (block ? 2 : 6)}>{group.animal}{group.animal === 'Sleep' ? ' on' : group.animal === 'Play' ? ' with' : ''}</tspan><tspan class="animal-domain" x={x} y={y + (block ? 11 : 7)}>{group.domain}</tspan></>}
            </text>;
          })}
        </svg>
        <div class="axis-summary" hidden={hideDescriptions}>
          <strong>Axes</strong>
          {layerAxes.map(axis => <p><AxisGlyph values={[axis]} id={`${id}-${layer}-axis`} /> <strong>{axis.operation} <span style={{ color: color(axis.root) }}>{axis.root}i</span>–<span style={{ color: color(axis.branch) }}>{axis.branch}e</span>:</strong> {axis.description.slice(axis.operation.length).trimStart()}</p>)}
          <p><strong>Quadra: {layer === 'Shadow' ? shadowQuadra[quadra] : quadra}</strong></p>
        </div>
      </div>; })}
  </div>;
}

export const App = () => {
  const [dominant, setDominant] = useState<FunctionName>('N');
  const [quadra, setQuadra] = useState<Quadra>('Alpha');
  const [showBlocks, setShowBlocks] = useState(true);
  const [showAnimals, setShowAnimals] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState(false);
  const [comparisonQuadra, setComparisonQuadra] = useState<Quadra>('Alpha');
  const [comparisonDominant, setComparisonDominant] = useState<FunctionName>('S');
  const canonical = stackInQuadra(quadra, dominant);
  const comparison = stackInQuadra(comparisonQuadra, comparisonDominant);
  const relation = relationship(canonical, comparison);
  const configuration = canonical.attitudes;

  return <main class={comparing ? 'workspace has-comparison' : 'workspace'}>
    <header class="masthead"><div><h1>Typology<span>.</span></h1><MiamiBeachLabsBrand /><p>Explore the geometry of cognitive functions.</p></div></header>
    <section class="layout">
      <aside class="surface"><h2>Foundations</h2>
        <p class="brain-help">Choose where both extraverted functions point.</p>
        <div class="brain"><div class="brain-direction">FRONT · ABSTRACT</div>
          <div class="quadra-controls" role="group" aria-label="Direction of extraverted functions">
          <button class="quadra-front" aria-pressed={quadra === 'Delta'} onClick={() => setQuadra('Delta')}><AxisGlyph values={[...axes(stackInQuadra('Delta', 'N').attitudes)]} id="quadra-delta" /><span>Delta · front</span></button>
          <button class="quadra-left" aria-pressed={quadra === 'Gamma'} onClick={() => setQuadra('Gamma')}><AxisGlyph values={[...axes(stackInQuadra('Gamma', 'N').attitudes)]} id="quadra-gamma" /><span>Gamma<br />left</span></button>
          <svg class="brain-diagram" viewBox="0 0 320 330" role="img" aria-label={`${quadra}: subject ${quadras[quadra].join(' and ')}`}>
            <path class="head-outline" d="M160 8 C150 8 145 27 137 30 C105 39 77 57 66 84 C55 105 51 132 42 151 C37 164 30 176 34 183 C37 188 44 186 47 184 C44 220 55 251 79 278 C102 302 129 316 160 318 C191 316 218 302 241 278 C265 251 276 220 273 184 C276 186 283 188 286 183 C290 176 283 164 278 151 C269 132 265 105 254 84 C243 57 215 39 183 30 C175 27 170 8 160 8 Z" />
            {regions.map(({ name, color: fill }) => {
              const shape = brainShapes[name];
              return <g class="brain-part">
                <path d={shape.path} fill={fill} /><path d={shape.path} fill="#fffdf8" fill-opacity={configuration[name] === 'i' ? '.55' : '0'} />
              </g>;
            })}
            {regions.map(({ name }) => <text class="brain-letter" x={brainShapes[name].x} y={brainShapes[name].y} text-anchor="middle" dominant-baseline="middle">{name}</text>)}
            {quadra === 'Alpha' || quadra === 'Gamma' ? <line x1="160" y1="46" x2="160" y2="303" class="quadra-line" /> : <line x1="50" y1="173" x2="270" y2="173" class="quadra-line" />}
            {quadra === 'Alpha' || quadra === 'Gamma' ? <g class="boundary-labels">
              <text x="100" y="75" text-anchor="middle">{quadra === 'Alpha' ? 'SUBJECT' : 'OBJECT'}</text>
              <text x="220" y="75" text-anchor="middle">{quadra === 'Alpha' ? 'OBJECT' : 'SUBJECT'}</text>
            </g> : <g class="boundary-labels">
              <text x="160" y="72" text-anchor="middle">{quadra === 'Beta' ? 'SUBJECT' : 'OBJECT'}</text>
              <text x="160" y="280" text-anchor="middle">{quadra === 'Beta' ? 'OBJECT' : 'SUBJECT'}</text>
            </g>}
          </svg>
          <button class="quadra-right" aria-pressed={quadra === 'Alpha'} onClick={() => setQuadra('Alpha')}><AxisGlyph values={[...axes(stackInQuadra('Alpha', 'N').attitudes)]} id="quadra-alpha" /><span>Alpha<br />right</span></button>
          <button class="quadra-back" aria-pressed={quadra === 'Beta'} onClick={() => setQuadra('Beta')}><AxisGlyph values={[...axes(stackInQuadra('Beta', 'N').attitudes)]} id="quadra-beta" /><span>Beta · back</span></button>
          </div>
          <div class="brain-direction">BACK · CONCRETE</div><div class="brain-sides">LEFT · ANALYTIC <span>RIGHT · HOLISTIC</span></div></div>
        <p class="brain-help">Light side: subject · introverted. Saturated side: object · extraverted.</p>
        <p class="quadra-description"><strong>{quadra}</strong> · {quadraDescriptions[quadra]}</p>
      </aside>
    <section class="surface cross-view"><h2>Cognitive architecture</h2><p class="brain-help">Select a function in the primary cross to make it dominant.</p>
      <label class="block-toggle"><input type="checkbox" checked={comparing} onChange={event => setComparing(event.currentTarget.checked)} /> Compare another type</label>
      {comparing && <label class="block-toggle"><input type="checkbox" checked={showDescriptions} onChange={event => setShowDescriptions(event.currentTarget.checked)} /> Show descriptions</label>}
      <label class="block-toggle"><input type="checkbox" checked={showBlocks} onChange={event => setShowBlocks(event.currentTarget.checked)} /> Show Socionics blocks</label>
      <label class="block-toggle"><input type="checkbox" checked={showAnimals} onChange={event => setShowAnimals(event.currentTarget.checked)} /> Show animals</label>
      {comparing && <label class="comparison-quadra">Comparison quadra
        <select value={comparisonQuadra} onChange={event => setComparisonQuadra(event.currentTarget.value as Quadra)}>
          {(Object.keys(quadras) as Quadra[]).map(name => <option value={name}>{name}</option>)}
        </select>
      </label>}
      {comparing && <p class="comparison-relationship"><strong>Socionics relationship: {relation.name}</strong>{relation.firstRole && <> · {typeNames(canonical)[0]}: {relation.firstRole} · {typeNames(comparison)[0]}: {relation.secondRole}</>}</p>}
      <div class={comparing ? 'crosses comparing' : 'crosses'}>
        <Cross id="reference" quadra={quadra} dominant={dominant} onDominant={setDominant} showBlocks={showBlocks} showAnimals={showAnimals} hideDescriptions={comparing && !showDescriptions} />
        {comparing && <Cross id="comparison" quadra={comparisonQuadra} dominant={comparisonDominant} onDominant={setComparisonDominant} showBlocks={showBlocks} showAnimals={showAnimals} hideDescriptions={!showDescriptions} />}
      </div>
      <p class="cross-key"><span><i class="subject-swatch" /> Hollow · introverted</span><span><i class="object-swatch" /> Filled · extraverted</span><span>Axis taper · introverted root to extraverted branch</span></p>
    </section>
    </section>
    <Insights selection={{ stack: canonical, quadra }} comparison={comparing ? { stack: comparison, quadra: comparisonQuadra } : undefined} />
  </main>;
};
