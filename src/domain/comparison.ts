import { axes } from './axes';
import { functions, type Configuration, type Stack } from './geometry';
import { functionLabel, interpret } from './interpretation';
import { relationship } from './relationships';

type ConfigurationStack = { order: Stack; attitudes: Configuration };

export function compare(first: ConfigurationStack, second: ConfigurationStack) {
  const left = interpret(first), right = interpret(second);
  const leftAxes = axes(first.attitudes), rightAxes = axes(second.attitudes);
  const sharedPrimary = left.primary.filter(value => right.primary.some(other => functionLabel(other) === functionLabel(value)));
  const sharedStrong = functions.filter(faculty => first.order.slice(0, 2).includes(faculty) && second.order.slice(0, 2).includes(faculty));
  const positions = left.modelA.map(position => ({
    function: position.function,
    first: position,
    second: right.modelA.find(other => functionLabel(other.function) === functionLabel(position.function))!,
  }));
  return {
    relationship: relationship(first, second),
    axes: leftAxes.map((axis, index) => ({ first: axis, second: rightAxes[index], shared: axis.name === rightAxes[index].name })),
    sharedPrimary,
    sharedStrong,
    sameClub: left.ego.club === right.ego.club,
    positions,
  };
}
