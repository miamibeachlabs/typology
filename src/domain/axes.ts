import { facultyNames, type Configuration, type FunctionName } from './geometry';

function axis(operation: 'Perception' | 'Judgment', pair: [FunctionName, FunctionName], attitudes: Configuration) {
  const root = pair.find(faculty => attitudes[faculty] === 'i');
  const branch = pair.find(faculty => attitudes[faculty] === 'e');
  if (!root || !branch) throw new Error('An axis needs one introverted and one extraverted function');
  return {
    operation,
    root,
    branch,
    name: `${root}i–${branch}e`,
    description: `${operation} branching ${facultyNames[branch]} rooted in ${facultyNames[root]}.`,
  };
}

export function axes(attitudes: Configuration) {
  return [axis('Perception', ['N', 'S'], attitudes), axis('Judgment', ['T', 'F'], attitudes)] as const;
}
