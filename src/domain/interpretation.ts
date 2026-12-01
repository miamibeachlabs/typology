import { opposite, toggle, typeLabel, type Attitude, type Configuration, type FunctionName, type Stack } from './geometry';

type OrientedFunction = { faculty: FunctionName; attitude: Attitude };
type Animal = 'Consume' | 'Blast' | 'Sleep' | 'Play';
type Club = 'NT' | 'ST' | 'NF' | 'SF';
type FunctionPair = [OrientedFunction, OrientedFunction];

const domains: Record<Club, string> = { NT: 'theories', ST: 'practices', NF: 'meanings', SF: 'experiences' };
const operations: Record<Animal, string> = { Consume: 'Acquire', Blast: 'Communicate', Sleep: 'Reflect on', Play: 'Interact through' };
const modelPositions = [
  { role: 'Leading', dimensions: 4, block: 'Ego', valued: true, strength: 'Strong', ring: 'Mental' },
  { role: 'Creative', dimensions: 3, block: 'Ego', valued: true, strength: 'Strong', ring: 'Mental' },
  { role: 'Role', dimensions: 2, block: 'Super-Ego', valued: false, strength: 'Weak', ring: 'Mental' },
  { role: 'Vulnerable', dimensions: 1, block: 'Super-Ego', valued: false, strength: 'Weak', ring: 'Mental' },
  { role: 'Suggestive', dimensions: 1, block: 'Super-Id', valued: true, strength: 'Weak', ring: 'Vital' },
  { role: 'Mobilizing', dimensions: 2, block: 'Super-Id', valued: true, strength: 'Weak', ring: 'Vital' },
  { role: 'Ignoring', dimensions: 3, block: 'Id', valued: false, strength: 'Strong', ring: 'Vital' },
  { role: 'Demonstrative', dimensions: 4, block: 'Id', valued: false, strength: 'Strong', ring: 'Vital' },
] as const;

export const functionLabel = (value: OrientedFunction) => value.faculty + value.attitude;

export function typeNames(stack: { order: Stack; attitudes: Configuration }) {
  const [leading, creative] = stack.order;
  const mbti = typeLabel(stack);
  const symbols: Record<FunctionName, string> = { N: 'I', S: 'S', T: 'L', F: 'E' };
  const socionics = symbols[leading] + symbols[creative] + stack.attitudes[leading].toUpperCase();
  const socionicsLetters = mbti.slice(0, 3) + (mbti[0] === 'I' ? (mbti[3] === 'J' ? 'p' : 'j') : mbti[3].toLowerCase());
  return [`${leading}${stack.attitudes[leading]}–${creative}`, mbti, socionics, socionicsLetters];
}
const reflect = (value: OrientedFunction): OrientedFunction => ({ ...value, attitude: toggle(value.attitude) });
const isPerceiving = (name: FunctionName) => name === 'N' || name === 'S';

function activity(pair: FunctionPair) {
  const observer = pair.find(value => isPerceiving(value.faculty))!;
  const decider = pair.find(value => !isPerceiving(value.faculty))!;
  const club = (observer.faculty + decider.faculty) as Club;
  const animal: Animal = observer.attitude === 'e'
    ? decider.attitude === 'i' ? 'Consume' : 'Play'
    : decider.attitude === 'e' ? 'Blast' : 'Sleep';
  return { pair, club, animal, domain: domains[club], description: `${operations[animal]} ${domains[club]}` };
}

export function interpret(stack: { order: Stack; attitudes: Configuration }) {
  const primary = stack.order.map(faculty => ({ faculty, attitude: stack.attitudes[faculty] })) as [OrientedFunction, OrientedFunction, OrientedFunction, OrientedFunction];
  const [leading, creative, tertiary, inferior] = primary;
  // Model A positions 3–8 are derived from the leading and creative functions.
  const modelFunctions = [leading, creative, { faculty: opposite[leading.faculty], attitude: leading.attitude }, { faculty: opposite[creative.faculty], attitude: creative.attitude }, inferior, tertiary, reflect(leading), reflect(creative)];
  const modelA = modelFunctions.map((value, index) => ({ function: value, position: index + 1, ...modelPositions[index] }));
  const blocks = [0, 2, 4, 6].map(index => ({ ...modelPositions[index], activity: activity([modelFunctions[index], modelFunctions[index + 1]]) }));
  const activities = [false, true].flatMap(shadow => {
    const oriented = shadow ? primary.map(reflect) : primary;
    const observers = oriented.filter(value => isPerceiving(value.faculty));
    const deciders = oriented.filter(value => !isPerceiving(value.faculty));
    return observers.flatMap(observer => deciders.map(decider => ({ ...activity([decider, observer]), shadow })));
  });
  const ego = activity([leading, creative]);
  const observer = [leading, creative].find(value => isPerceiving(value.faculty))!;
  const strategy = `${observer.attitude === 'e' ? 'Explore reality using' : 'Organize reality using'} ${domains[ego.club]}`;
  const socionics = typeNames(stack)[2];
  return { primary, ego, strategy, socionics, blocks, modelA, activities };
}
