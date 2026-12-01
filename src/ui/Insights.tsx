import { functionLabel, interpret, typeNames } from '../domain/interpretation';
import { type Configuration, type Stack } from '../domain/geometry';

export function Insights({ stack }: { stack: { order: Stack; attitudes: Configuration } }) {
  const { primary, ego, strategy, blocks, modelA, activities } = interpret(stack);
  const [, mbti, socionics, socionicsLetters] = typeNames(stack);
  return <section class="surface insights">
    <p class="eyebrow">DERIVED FROM THE CONFIGURATION</p>
    <h2>{functionLabel(primary[0])}–{primary[1].faculty} · {strategy}</h2>
    <p>{mbti} · {socionics} · {socionicsLetters}</p>

    <h3>Exploration and application</h3>
    <p>{strategy}. The dominant pair belongs to the {ego.club} club: {ego.description.toLowerCase()}.</p>

    <h3>Animals and clubs</h3>
    <p>Each judging–perceiving pair combines an animal with a club. Primary and shadow reverse the attitudes of the same faculties.</p>
    <div class="table-scroll"><table><thead><tr><th>View</th><th>Functions</th><th>Club</th><th>Animal</th><th>Activity</th></tr></thead><tbody>
      {activities.map(item => <tr><td>{item.shadow ? 'Shadow' : 'Primary'}</td><td>{item.pair.map(functionLabel).join('–')}</td><td>{item.club}</td><td>{item.animal}</td><td>{item.description}</td></tr>)}
    </tbody></table></div>

    <h3>Socionics Model A blocks</h3>
    <p>Animals and club descriptions applied to Model A blocks are a synthesis of the models.</p>
    <div class="table-scroll"><table><thead><tr><th>Block</th><th>Functions</th><th>Animal · club</th><th>Activity</th><th>Properties</th></tr></thead><tbody>
      {blocks.map(block => <tr><th scope="row">{block.block}</th><td>{block.activity.pair.map(functionLabel).join('–')}</td><td>{block.activity.animal} · {block.activity.club}</td><td>{block.activity.description}</td><td>{block.strength} · {block.valued ? 'valued' : 'unvalued'} · {block.ring.toLowerCase()}</td></tr>)}
    </tbody></table></div>

    <h3>Model A positions</h3>
    <div class="table-scroll"><table><thead><tr><th>Position</th><th>Function</th><th>Role</th><th>Dimensions</th><th>Valuation</th></tr></thead><tbody>
      {modelA.map(position => <tr><td>{position.position}</td><td>{functionLabel(position.function)}</td><td>{position.role}</td><td>{position.dimensions}D</td><td>{position.valued ? 'Valued' : 'Unvalued'}</td></tr>)}
    </tbody></table></div>
    <p class="insights-note">The Socionics labels use the corresponding function configuration; conventions for translating between systems can differ. These activities describe pairings, not an OP animal priority order.</p>
  </section>;
}
