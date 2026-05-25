import { elements } from './elements';

export interface Atom {
  symbol: keyof typeof elements;
  position: [number, number, number];
}

export interface MoleculeData {
  name: string;
  formula: string;
  atoms: Atom[];
}

export const molecules: Record<string, MoleculeData> = {
  methane: {
    name: 'Methane',
    formula: 'CH4',
    atoms: [
      { symbol: 'C', position: [0, 0, 0] },
      { symbol: 'H', position: [0.63, 0.63, 0.63] },
      { symbol: 'H', position: [-0.63, -0.63, 0.63] },
      { symbol: 'H', position: [-0.63, 0.63, -0.63] },
      { symbol: 'H', position: [0.63, -0.63, -0.63] },
    ],
  },
  water: {
    name: 'Water',
    formula: 'H2O',
    atoms: [
      { symbol: 'O', position: [0, 0, 0] },
      { symbol: 'H', position: [0.76, -0.59, 0] },
      { symbol: 'H', position: [-0.76, -0.59, 0] },
    ],
  },
  carbonDioxide: {
    name: 'Carbon Dioxide',
    formula: 'CO2',
    atoms: [
      { symbol: 'C', position: [0, 0, 0] },
      { symbol: 'O', position: [1.16, 0, 0] },
      { symbol: 'O', position: [-1.16, 0, 0] },
    ],
  },
  ammonia: {
    name: 'Ammonia',
    formula: 'NH3',
    atoms: [
      { symbol: 'N', position: [0, 0, 0] },
      { symbol: 'H', position: [0.94, -0.38, 0] },
      { symbol: 'H', position: [-0.47, -0.38, 0.81] },
      { symbol: 'H', position: [-0.47, -0.38, -0.81] },
    ],
  },
};
