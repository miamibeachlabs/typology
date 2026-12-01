import { expect, test } from 'bun:test';
import { functions, quadras, stackInQuadra, type Quadra } from './geometry';
import { typeNames } from './interpretation';
import { relationship } from './relationships';

// Standard intertype chart, read row to column. Bf/Bn and Sv/Su identify the row's role.
// https://www.socionicsinsight.com/relations/
const types = 'ILE SEI ESE LII EIE LSI SLE IEI SEE ILI LIE ESI LSE EII IEE SLI'.split(' ');
const chart = [
  'Id Du Ac Mi Bf Sv Bu Mg SE Ex QI Co Bn Su Ki SD',
  'Du Id Mi Ac Sv Bf Mg Bu Ex SE Co QI Su Bn SD Ki',
  'Ac Mi Id Du Ki SD Bn Su QI Co SE Ex Bu Mg Bf Sv',
  'Mi Ac Du Id SD Ki Su Bn Co QI Ex SE Mg Bu Sv Bf',
  'Bn Su Ki SD Id Du Ac Mi Bf Sv Bu Mg SE Ex QI Co',
  'Su Bn SD Ki Du Id Mi Ac Sv Bf Mg Bu Ex SE Co QI',
  'Bu Mg Bf Sv Ac Mi Id Du Ki SD Bn Su QI Co SE Ex',
  'Mg Bu Sv Bf Mi Ac Du Id SD Ki Su Bn Co QI Ex SE',
  'SE Ex QI Co Bn Su Ki SD Id Du Ac Mi Bf Sv Bu Mg',
  'Ex SE Co QI Su Bn SD Ki Du Id Mi Ac Sv Bf Mg Bu',
  'QI Co SE Ex Bu Mg Bf Sv Ac Mi Id Du Ki SD Bn Su',
  'Co QI Ex SE Mg Bu Sv Bf Mi Ac Du Id SD Ki Su Bn',
  'Bf Sv Bu Mg SE Ex QI Co Bn Su Ki SD Id Du Ac Mi',
  'Sv Bf Mg Bu Ex SE Co QI Su Bn SD Ki Du Id Mi Ac',
  'Ki SD Bn Su QI Co SE Ex Bu Mg Bf Sv Ac Mi Id Du',
  'SD Ki Su Bn Co QI Ex SE Mg Bu Sv Bf Mi Ac Du Id',
].map(row => row.split(' '));

test('all 256 ordered pairs agree with the intertype chart', () => {
  const configurations = (Object.keys(quadras) as Quadra[]).flatMap(quadra => functions.map(dominant => stackInQuadra(quadra, dominant)));
  const byType = new Map(configurations.map(stack => [typeNames(stack)[2], stack]));
  const codes: Record<string, string> = {
    Identity: 'Id', Duality: 'Du', Activation: 'Ac', Mirror: 'Mi', Business: 'Bu', Mirage: 'Mg',
    'Super-ego': 'SE', 'Contrary (extinguishment)': 'Ex', 'Quasi-identical': 'QI', Conflict: 'Co', Kindred: 'Ki', 'Semi-dual': 'SD',
    benefactor: 'Bf', beneficiary: 'Bn', supervisor: 'Sv', supervisee: 'Su',
  };
  for (const [row, first] of types.entries()) for (const [column, second] of types.entries()) {
    const result = relationship(byType.get(first)!, byType.get(second)!);
    expect(codes[result.firstRole ?? result.name]).toBe(chart[row][column]);
  }
});
