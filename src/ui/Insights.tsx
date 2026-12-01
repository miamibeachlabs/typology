import { axes } from '../domain/axes';
import { compare } from '../domain/comparison';
import { axisInterpretations } from '../domain/explanations';
import { dimensionalShadow, facultyNames, shadowQuadra, type Configuration, type Quadra, type Stack } from '../domain/geometry';
import { functionLabel, interpret, typeNames } from '../domain/interpretation';
import { QuadraMark } from './AxisGraphics';

type ConfigurationStack = { order: Stack; attitudes: Configuration };
type Selection = { stack: ConfigurationStack; quadra: Quadra };

function Profile({ stack, quadra }: Selection) {
  const { primary, ego, strategy, blocks, modelA, activities } = interpret(stack);
  const shadow = dimensionalShadow(stack);
  const shadowInterpretations = axisInterpretations(shadow.attitudes);
  return <>
    <h3>{typeNames(stack)[0]} · {strategy}</h3>
    <p>{typeNames(stack).slice(1).join(' · ')} · <QuadraMark quadra={quadra} id="profile-quadra" /> quadra</p>
    <p>The primary pair {primary.slice(0, 2).map(functionLabel).join('–')} combines {ego.club} interests in {ego.domain} with {ego.animal}: {ego.description.toLowerCase()}.</p>
    <p>{primary.map(functionLabel).join(' · ')} is the primary stack. Its complementary configuration is {typeNames(shadow)[0]} in <QuadraMark quadra={shadowQuadra[quadra]} id="profile-shadow-quadra" />, with {axes(shadow.attitudes).map(axis => axis.name).join(' and ')} axes.</p>
    <h3>Interpretation</h3>
    <p>{axisInterpretations(stack.attitudes).map(item => item.text).join(' ')}</p>
    <p>In the shadow, the same faculties exchange their inward and outward orientations: {shadowInterpretations[0].text.replace(/^./, letter => letter.toLowerCase())} {shadowInterpretations[1].text}</p>
    <details class="insight-group">
      <summary>How to read the profile</summary>
      <p>Perception brings together intuition and sensation; judgment brings together thinking and feeling. Each axis pairs an introverted function, the inner root, with an extraverted function, its outward branch. The pair describes a relationship, not a hierarchy between its two functions.</p>
      <p>The primary pair combines one perceiving function and one judging function. Its club names their shared domain of interest, while its animal describes an activity formed by their orientations. The shadow shows the complementary orientations of the same faculties.</p>
      <p>In Socionics Model A, functions also have positions grouped into four blocks. The Ego and Super-Id contain valued functions; the Super-Ego and Id contain unvalued functions. Dimensionality is a separate Model A classification, so a function can be strong without being valued.</p>
    </details>
    <details class="insight-group">
      <summary>Axes and activities</summary>
      {axes(stack.attitudes).map(axis => <p><strong>{axis.name}</strong> · {axis.description}</p>)}
      <div class="table-scroll"><table><thead><tr><th>View</th><th>Functions</th><th>Club</th><th>Animal</th><th>Activity</th></tr></thead><tbody>
        {activities.map(item => <tr><td>{item.shadow ? 'Shadow' : 'Type'}</td><td>{item.pair.map(functionLabel).join('–')}</td><td>{item.club}</td><td>{item.animal}</td><td>{item.description}</td></tr>)}
      </tbody></table></div>
    </details>
    <details class="insight-group">
      <summary>Socionics blocks and positions</summary>
      <div class="table-scroll"><table><thead><tr><th>Block</th><th>Functions</th><th>Animal · club</th><th>Activity</th><th>Properties</th></tr></thead><tbody>
        {blocks.map(block => <tr><th scope="row">{block.block}</th><td>{block.activity.pair.map(functionLabel).join('–')}</td><td>{block.activity.animal} · {block.activity.club}</td><td>{block.activity.description}</td><td>{block.strength} · {block.valued ? 'valued' : 'unvalued'} · {block.ring.toLowerCase()}</td></tr>)}
      </tbody></table></div>
      <div class="table-scroll"><table><thead><tr><th>Position</th><th>Function</th><th>Role</th><th>Dimensions</th><th>Valuation</th></tr></thead><tbody>
        {modelA.map(position => <tr><td>{position.position}</td><td>{functionLabel(position.function)}</td><td>{position.role}</td><td>{position.dimensions}D</td><td>{position.valued ? 'Valued' : 'Unvalued'}</td></tr>)}
      </tbody></table></div>
      <p class="insights-note">Animals and clubs applied to Model A blocks combine the two models. These pairings do not establish an OP animal priority order.</p>
    </details>
  </>;
}

function Comparison({ first, second }: { first: Selection; second: Selection }) {
  const result = compare(first.stack, second.stack);
  const firstName = typeNames(first.stack)[0], secondName = typeNames(second.stack)[0];
  const firstProfile = interpret(first.stack), secondProfile = interpret(second.stack);
  const relation = result.relationship;
  const firstLeading = result.positions.find(item => item.first.position === 1)!;
  const secondLeading = result.positions.find(item => item.second.position === 1)!;
  return <section class="insight-comparison">
    <h3>{firstName} and {secondName} · {relation.name}</h3>
    {relation.firstRole && <p>{firstName} is the {relation.firstRole}; {secondName} is the {relation.secondRole}.</p>}
    <p><strong>Quadra:</strong> {first.quadra === second.quadra ? <>Both belong to <QuadraMark quadra={first.quadra} id="comparison-shared-quadra" />.</> : <>{firstName} belongs to <QuadraMark quadra={first.quadra} id="comparison-first-quadra" />; {secondName} belongs to <QuadraMark quadra={second.quadra} id="comparison-second-quadra" />.</>}</p>
    <p><strong>Primary interest:</strong> {result.sameClub ? `Both use the ${firstProfile.ego.club} club and share an interest in ${firstProfile.ego.domain}.` : `${firstName} uses ${firstProfile.ego.club} (${firstProfile.ego.domain}); ${secondName} uses ${secondProfile.ego.club} (${secondProfile.ego.domain}).`}</p>
    <p><strong>Strategies:</strong> {firstName}: {firstProfile.strategy.toLowerCase()}; {secondName}: {secondProfile.strategy.toLowerCase()}.</p>
    {result.axes.map(axis => <p><strong>{axis.first.operation} axis:</strong> {axis.shared ? `Both use ${axis.first.name}, sharing the same inner root and outward branch.` : `${firstName} uses ${axis.first.name}; ${secondName} uses ${axis.second.name}, exchanging which faculty is the root and which is the branch.`}</p>)}
    <p><strong>Shared primary functions:</strong> {result.sharedPrimary.length ? result.sharedPrimary.map(functionLabel).join(' · ') : 'None'}.</p>
    <p><strong>Shared strong faculties:</strong> {result.sharedStrong.length ? result.sharedStrong.map(faculty => facultyNames[faculty]).join(' · ') : 'None'}.</p>
    <p><strong>Leading functions across the two types:</strong> {functionLabel(firstLeading.function)} is leading for {firstName} and {firstLeading.second.role.toLowerCase()} ({firstLeading.second.block}) for {secondName}.{functionLabel(firstLeading.function) !== functionLabel(secondLeading.function) && <> {functionLabel(secondLeading.function)} is leading for {secondName} and {secondLeading.first.role.toLowerCase()} ({secondLeading.first.block}) for {firstName}.</>}</p>
    <details class="insight-group">
      <summary>Compare all Model A positions</summary>
      <div class="table-scroll"><table><thead><tr><th>Function</th><th>{firstName}</th><th>{secondName}</th></tr></thead><tbody>
        {result.positions.map(item => <tr><th scope="row">{functionLabel(item.function)}</th><td>{item.first.position} · {item.first.role} · {item.first.block} · {item.first.dimensions}D</td><td>{item.second.position} · {item.second.role} · {item.second.block} · {item.second.dimensions}D</td></tr>)}
      </tbody></table></div>
    </details>
  </section>;
}

export function Insights({ selection, comparison }: { selection: Selection; comparison?: Selection }) {
  return <section class="surface insights">
    <details>
      <summary class="insights-title">Interpretation and details</summary>
      <p class="eyebrow">DERIVED FROM THE CONFIGURATION</p>
      <Profile {...selection} />
      {comparison && <Comparison first={selection} second={comparison} />}
    </details>
  </section>;
}
