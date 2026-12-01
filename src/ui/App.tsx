import { useState } from 'preact/hooks';
import { dimensionalShadow, quadras, shadowQuadra, stackInQuadra, toggle, type Configuration, type FunctionName, type Quadra } from '../domain/geometry';
import { interpret, typeNames } from '../domain/interpretation';
import { axes } from '../domain/axes';
import { relationship } from '../domain/relationships';
import { Insights } from './Insights';
import { MiamiBeachLabsBrand } from './MiamiBeachLabsBrand';
import { AxisGlyph, AxisRibbon, QuadraMark, color, crossPosition, regions } from './AxisGraphics';

const radii = [50, 34, 21, 14];

const brainShapes: Record<FunctionName, { path: string; x: number; y: number }> = {
  T: { path: 'M157 48 C148 42 137 47 130 51 C112 51 100 61 96 68 C82 73 76 83 75 92 C64 99 61 111 63 119 C54 130 55 141 58 148 C49 157 50 165 50 170 L157 170 Z', x: 106, y: 125 },
  N: { path: 'M163 48 C172 42 183 47 190 51 C208 51 220 61 224 68 C238 73 244 83 245 92 C256 99 259 111 257 119 C266 130 265 141 262 148 C271 157 270 165 270 170 L163 170 Z', x: 214, y: 125 },
  S: { path: 'M50 176 L157 176 L157 291 C155 303 143 305 133 301 C123 300 116 292 105 288 C89 282 78 275 70 262 C59 249 52 235 50 220 C47 206 45 189 50 176 Z', x: 105, y: 232 },
  F: { path: 'M270 176 L163 176 L163 291 C165 303 177 305 187 301 C197 300 204 292 215 288 C231 282 242 275 250 262 C261 249 268 235 270 220 C273 206 275 189 270 176 Z', x: 215, y: 232 },
};
const quadraDescriptions: Record<Quadra, string> = {
  Alpha: 'Holistic branches, analytic roots',
  Beta: 'Concrete branches, abstract roots',
  Gamma: 'Analytic branches, holistic roots',
  Delta: 'Abstract branches, concrete roots',
};

function QuadraChoice({ name, position, selected, onSelect }: { name: Quadra; position: string; selected: boolean; onSelect: () => void }) {
  return <button class={position} aria-pressed={selected} onClick={onSelect}>
    <span class="quadra-copy"><strong class="quadra-choice-title">{name}<AxisGlyph values={[...axes(stackInQuadra(name, 'N').attitudes)]} id={`quadra-${name.toLowerCase()}`} /></strong><span>{quadraDescriptions[name]}</span></span>
  </button>;
}

function AxisSummary({ configuration, quadra, id, hidden = false }: { configuration: Configuration; quadra: Quadra; id: string; hidden?: boolean }) {
  return <div class="axis-summary" hidden={hidden}>
    <p><strong><QuadraMark quadra={quadra} label={`${quadra} quadra:`} id={`${id}-quadra`} /></strong> {quadraDescriptions[quadra]}</p>
    {axes(configuration).map(axis => <p><strong>{axis.operation} axis: <span style={{ color: color(axis.root) }}>{axis.root}i</span>–<span style={{ color: color(axis.branch) }}>{axis.branch}e</span></strong> <AxisGlyph values={[axis]} id={`${id}-axis`} /> {axis.description.slice(axis.operation.length).trimStart()}</p>)}
  </div>;
}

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
        <p class="cross-layer-label">{layer === 'Primary' ? 'Type' : 'Shadow'} · <span style={{ color: color(leading) }}>{leading}{layerStack.attitudes[leading]}</span>–<span style={{ color: color(secondary) }}>{secondary}</span> {!hideDescriptions && <span class="cross-strategy">· {strategy}</span>}</p>
        <p class="cross-other-names" hidden={hideDescriptions}>Other names · {otherNames.join(' · ')}</p>
        <svg class="cross-diagram" viewBox="0 0 360 320" role={layer === 'Primary' ? 'group' : 'img'} aria-label={`${layer === 'Primary' ? 'Type' : 'Shadow'} complementary axes: ${canonical.order.map(name => name + (layer === 'Shadow' ? toggle(configuration[name]) : configuration[name])).join(', ')}`}>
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
        <AxisSummary configuration={layerStack.attitudes} quadra={layer === 'Shadow' ? shadowQuadra[quadra] : quadra} id={`${id}-${layer}`} hidden={hideDescriptions} />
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
        <div class="foundations-copy">
          <p>Cognition has four fundamental faculties:</p>
          <strong>Judgment</strong>
          <ul>
            <li><strong style={{ color: color('T') }}>Thinking (T):</strong> reasoning and logic.</li>
            <li><strong style={{ color: color('F') }}>Feeling (F):</strong> values and significance.</li>
          </ul>
          <strong>Perception</strong>
          <ul>
            <li><strong style={{ color: color('N') }}>Intuition (N):</strong> patterns and possibilities.</li>
            <li><strong style={{ color: color('S') }}>Sensation (S):</strong> concrete experience.</li>
          </ul>
          <p>Each faculty has an inward (introverted) and outward (extraverted) orientation, giving us eight cognitive functions.</p>
          <p>The brain metaphor places abstract cognition at the front, concrete at the back, analytic (parts) on the left, and holistic (wholes) on the right.</p>
          <p>Each quadra combines perception and judgment axes, with introverted roots and extraverted branches.</p>
          <p>Select a quadra to explore its orientation.</p>
        </div>
        <div class="brain"><div class="brain-direction">FRONT · ABSTRACT</div>
          <div class="quadra-controls" role="group" aria-label="Direction of extraverted functions">
          <QuadraChoice name="Delta" position="quadra-front" selected={quadra === 'Delta'} onSelect={() => setQuadra('Delta')} />
          <QuadraChoice name="Gamma" position="quadra-left" selected={quadra === 'Gamma'} onSelect={() => setQuadra('Gamma')} />
          <svg class="brain-diagram" viewBox="0 0 320 330" role="img" aria-label={`Brain faculties in the ${quadra} quadra`}>
            <path class="head-outline" d="M160 8 C150 8 145 27 137 30 C105 39 77 57 66 84 C55 105 51 132 42 151 C37 164 30 176 34 183 C37 188 44 186 47 184 C44 220 55 251 79 278 C102 302 129 316 160 318 C191 316 218 302 241 278 C265 251 276 220 273 184 C276 186 283 188 286 183 C290 176 283 164 278 151 C269 132 265 105 254 84 C243 57 215 39 183 30 C175 27 170 8 160 8 Z" />
            {regions.map(({ name, color: fill }) => {
              const shape = brainShapes[name];
              return <g class="brain-part">
                <path d={shape.path} fill={fill} /><path d={shape.path} fill="#fffdf8" fill-opacity={configuration[name] === 'i' ? '.55' : '0'} />
              </g>;
            })}
            {regions.map(({ name }) => <text class="brain-letter" x={brainShapes[name].x} y={brainShapes[name].y} text-anchor="middle" dominant-baseline="middle">{name}</text>)}
          </svg>
          <QuadraChoice name="Alpha" position="quadra-right" selected={quadra === 'Alpha'} onSelect={() => setQuadra('Alpha')} />
          <QuadraChoice name="Beta" position="quadra-back" selected={quadra === 'Beta'} onSelect={() => setQuadra('Beta')} />
          </div>
          <div class="brain-direction">BACK · CONCRETE</div><div class="brain-sides">LEFT · ANALYTIC <span>RIGHT · HOLISTIC</span></div></div>
        <AxisSummary configuration={configuration} quadra={quadra} id="foundations" />
      </aside>
    <section class="surface cross-view"><h2>Cognitive architecture</h2><p class="brain-help">A personality type is described by its dominant function and auxiliary faculty (e.g. Ne–T), which together determine the full cognitive stack.</p><p class="brain-help">The shadow represents the subconscious counterpart of the type, with all cognitive functions reversing their inward and outward orientations.</p><p class="brain-help">Select a function in the type cross to make it dominant.</p>
      <label class="block-toggle"><input type="checkbox" checked={comparing} onChange={event => setComparing(event.currentTarget.checked)} /> Compare another type</label>
      {comparing && <label class="block-toggle"><input type="checkbox" checked={showDescriptions} onChange={event => setShowDescriptions(event.currentTarget.checked)} /> Show descriptions</label>}
      <label class="block-toggle"><input type="checkbox" checked={showBlocks} onChange={event => setShowBlocks(event.currentTarget.checked)} /> Show Socionics blocks</label>
      <label class="block-toggle"><input type="checkbox" checked={showAnimals} onChange={event => setShowAnimals(event.currentTarget.checked)} /> Show animals</label>
      {comparing && <div class="comparison-quadra"><span>Comparison quadra</span>
        <details class="quadra-menu">
          <summary aria-label={`Comparison quadra: ${comparisonQuadra}`}><QuadraMark quadra={comparisonQuadra} id="comparison-selected" /></summary>
          <div class="quadra-options" role="group" aria-label="Choose comparison quadra">
            {(Object.keys(quadras) as Quadra[]).map(name => <button type="button" aria-label={name} aria-pressed={comparisonQuadra === name} onClick={event => {
              setComparisonQuadra(name);
              const menu = event.currentTarget.closest('details')!;
              menu.open = false;
              menu.querySelector('summary')?.focus();
            }}><QuadraMark quadra={name} id={`comparison-option-${name}`} /></button>)}
          </div>
        </details>
      </div>}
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
