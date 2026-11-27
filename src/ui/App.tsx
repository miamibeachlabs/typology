import { useState } from 'preact/hooks';
import { canonicalStack, neighbors, toggle, type Attitude, type FunctionName } from '../domain/geometry';

const regions: { name: FunctionName; label: string; title: string; color: string }[] = [
  { name: 'T', label: 'Front left', title: 'Thinking', color: '#4285D4' },
  { name: 'N', label: 'Front right', title: 'Intuition', color: '#A3CE39' },
  { name: 'S', label: 'Back left', title: 'Sensation', color: '#C58A43' },
  { name: 'F', label: 'Back right', title: 'Feeling', color: '#E45353' },
];
const color = (name: FunctionName) => regions.find(region => region.name === name)!.color;
const brainShapes: Record<FunctionName, { path: string; x: number; y: number }> = {
  T: { path: 'M157 48 C148 42 137 47 130 51 C112 51 100 61 96 68 C82 73 76 83 75 92 C64 99 61 111 63 119 C54 130 55 141 58 148 C49 157 50 165 50 170 L157 170 Z', x: 106, y: 125 },
  N: { path: 'M163 48 C172 42 183 47 190 51 C208 51 220 61 224 68 C238 73 244 83 245 92 C256 99 259 111 257 119 C266 130 265 141 262 148 C271 157 270 165 270 170 L163 170 Z', x: 214, y: 125 },
  S: { path: 'M50 176 L157 176 L157 291 C155 303 143 305 133 301 C123 300 116 292 105 288 C89 282 78 275 70 262 C59 249 52 235 50 220 C47 206 45 189 50 176 Z', x: 105, y: 232 },
  F: { path: 'M270 176 L163 176 L163 291 C165 303 177 305 187 301 C197 300 204 292 215 288 C231 282 242 275 250 262 C261 249 268 235 270 220 C273 206 275 189 270 176 Z', x: 215, y: 232 },
};

export const App = () => {
  const [dominant, setDominant] = useState<FunctionName>('N');
  const [secondary, setSecondary] = useState<FunctionName>('T');
  const [attitude, setAttitude] = useState<Attitude>('e');
  const canonical = canonicalStack(dominant, secondary, attitude);
  const configuration = canonical.attitudes;
  const radii = [50, 34, 21, 14];
  const chooseDominant = (name: FunctionName) => {
    setDominant(name);
    if (!neighbors(name).includes(secondary)) setSecondary(neighbors(name)[0]);
  };
  const chooseSecondary = (name: FunctionName) => setSecondary(name);
  const chooseAttitude = (value: Attitude) => setAttitude(value);
  const reset = () => { setDominant('N'); setSecondary('T'); setAttitude('e'); };
  const crossPosition = (name: FunctionName) => ({ x: name === 'T' || name === 'S' ? 95 : 265, y: name === 'T' || name === 'N' ? 80 : 240 });
  const first = crossPosition(dominant), second = crossPosition(secondary);

  return <main class="workspace">
    <header class="masthead"><div><p class="eyebrow">MIAMI BEACH LABS / EXPLORATION 01</p><h1>Typology<span>.</span></h1><p>Explore the geometry of cognitive functions.</p></div></header>
    <section class="layout">
      <aside class="surface"><p class="eyebrow">BRAIN REGIONS</p><h2>Build a configuration</h2>
        <p class="brain-help">Select a dominant; select it again to flip its attitude. Choose an arrow for secondary.</p>
        <div class="brain"><div class="brain-direction">FRONT · ABSTRACT</div>
          <svg class="brain-diagram" viewBox="0 0 320 330" role="group" aria-label="Choose dominant and secondary functions">
            <path class="head-outline" d="M160 8 C150 8 145 27 137 30 C105 39 77 57 66 84 C55 105 51 132 42 151 C37 164 30 176 34 183 C37 188 44 186 47 184 C44 220 55 251 79 278 C102 302 129 316 160 318 C191 316 218 302 241 278 C265 251 276 220 273 184 C276 186 283 188 286 183 C290 176 283 164 278 151 C269 132 265 105 254 84 C243 57 215 39 183 30 C175 27 170 8 160 8 Z" />
            {regions.map(({ name, title, color: fill }) => {
              const shape = brainShapes[name];
              const select = () => dominant === name ? chooseAttitude(toggle(configuration[name])) : chooseDominant(name);
              return <g class="brain-part" role="button" aria-label={dominant === name ? `Toggle ${title} dominant attitude` : `Choose ${title} as dominant`} aria-pressed={dominant === name} tabindex={0} onClick={select} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } }}>
                <path d={shape.path} fill={fill} /><text x={shape.x} y={shape.y} text-anchor="middle" dominant-baseline="middle">{name}</text>
                {(name === dominant || name === secondary) && <g class="rank-mark"><circle cx={shape.x + 25} cy={shape.y - 31} r="12" /><text x={shape.x + 25} y={shape.y - 31} text-anchor="middle" dominant-baseline="middle">{name === dominant ? '1' : '2'}</text></g>}
              </g>;
            })}
            {neighbors(dominant).map(name => {
              const origin = brainShapes[dominant], target = brainShapes[name];
              const dx = target.x - origin.x, dy = target.y - origin.y;
              const length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length;
              const x = (origin.x + target.x) / 2, y = (origin.y + target.y) / 2;
              const select = () => chooseSecondary(name);
              return <g class={`secondary-arrow ${secondary === name ? 'selected' : ''}`} role="button" tabindex={0} aria-label={`Choose ${regions.find(region => region.name === name)!.title} as secondary`} aria-pressed={secondary === name} onClick={select} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } }} transform={`translate(${x} ${y}) rotate(${Math.atan2(uy, ux) * 180 / Math.PI})`}>
                <circle r="18" /><path d="M-8 0 H7 M2 -5 L8 0 L2 5" />
              </g>;
            })}
          </svg>
          <div class="brain-direction">BACK · CONCRETE</div><div class="brain-sides">LEFT · ANALYTIC <span>RIGHT · HOLISTIC</span></div></div>
        <fieldset class="attitude-choice"><legend>Dominant attitude</legend><label><input type="radio" name="attitude" checked={attitude === 'e'} onChange={() => chooseAttitude('e')} /> Extraverted</label><label><input type="radio" name="attitude" checked={attitude === 'i'} onChange={() => chooseAttitude('i')} /> Introverted</label></fieldset>
        <button onClick={reset}>Reset exploration</button>
      </aside>
    <section class="surface cross-view"><p class="eyebrow">FUNCTION AXES</p><h2>Crossed view</h2>
      {(['Primary', 'Shadow'] as const).map(layer => <div class={`cross-layer ${layer.toLowerCase()}`}>
        <p class="cross-layer-label">{layer}</p>
        <svg class="cross-diagram" viewBox="0 0 360 320" role="img" aria-label={`${layer} complementary axes: ${canonical.order.map(name => name + (layer === 'Shadow' ? toggle(configuration[name]) : configuration[name])).join(', ')}`}>
          <rect x={Math.min(first.x, second.x) - 55} y={Math.min(first.y, second.y) - 55} width={Math.abs(first.x - second.x) + 110} height={Math.abs(first.y - second.y) + 110} rx="48" fill="none" stroke="#344e55" stroke-width="2.5" stroke-dasharray={layer === 'Shadow' ? '6 5' : undefined} />
          <line x1="95" y1="80" x2="265" y2="240" stroke="#52646a" stroke-width="3" stroke-dasharray={layer === 'Shadow' ? '6 4' : undefined} />
          <line x1="265" y1="80" x2="95" y2="240" stroke="#52646a" stroke-width="3" stroke-dasharray={layer === 'Shadow' ? '6 4' : undefined} />
          {regions.map(({ name }) => {
            const x = name === 'T' || name === 'S' ? 95 : 265;
            const y = name === 'T' || name === 'N' ? 80 : 240;
            const orientation = layer === 'Shadow' ? toggle(configuration[name]) : configuration[name];
            return <g transform={`translate(${x} ${y})`}>
              <circle r={radii[canonical.order.indexOf(name)]} fill={orientation === 'i' ? '#fffdf8' : layer === 'Shadow' ? `color-mix(in srgb, ${color(name)} 45%, white)` : color(name)} stroke={color(name)} stroke-opacity={layer === 'Shadow' ? '.65' : '1'} stroke-width="3" stroke-dasharray={layer === 'Shadow' ? '6 4' : undefined} />
              <text text-anchor="middle" dy=".35em" fill="#152c35" font-weight="bold" font-size="16">{name}{orientation}</text>
            </g>;
          })}
        </svg>
      </div>)}
      <p class="cross-key"><span><i class="subject-swatch" /> Hollow · introverted</span><span><i class="object-swatch" /> Filled · extraverted</span><span><i class="pair-swatch" /> Dominant + secondary</span></p>
    </section>
    </section>
  </main>;
};
