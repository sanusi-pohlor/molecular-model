export interface AtomPosition {
  symbol: string;
  position: [number, number, number];
}

export interface ExplicitBond {
  from: number;
  to: number;
  order?: 1 | 2 | 3;
}

export interface MoleculeData {
  id?: string;
  name: string;
  formula: string;
  geometry?: string;
  description?: string;
  atoms: AtomPosition[];
  bonds?: ExplicitBond[];
}

export const PRESET_MOLECULES: MoleculeData[] = [
  {
    id: 'water',
    name: 'Water',
    formula: 'H2O',
    geometry: 'Bent (104.5°)',
    description: 'Essential polar solvent with two lone pairs on oxygen.',
    atoms: [
      { symbol: 'O', position: [0, 0.25, 0] },
      { symbol: 'H', position: [0.76, -0.34, 0] },
      { symbol: 'H', position: [-0.76, -0.34, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
    ],
  },
  {
    id: 'methane',
    name: 'Methane',
    formula: 'CH4',
    geometry: 'Tetrahedral (109.5°)',
    description: 'Simplest alkane and primary component of natural gas.',
    atoms: [
      { symbol: 'C', position: [0, 0, 0] },
      { symbol: 'H', position: [0.63, 0.63, 0.63] },
      { symbol: 'H', position: [-0.63, -0.63, 0.63] },
      { symbol: 'H', position: [-0.63, 0.63, -0.63] },
      { symbol: 'H', position: [0.63, -0.63, -0.63] },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
    ],
  },
  {
    id: 'carbon-dioxide',
    name: 'Carbon Dioxide',
    formula: 'CO2',
    geometry: 'Linear (180°)',
    description: 'Linear molecule with two carbon-oxygen double bonds.',
    atoms: [
      { symbol: 'C', position: [0, 0, 0] },
      { symbol: 'O', position: [1.16, 0, 0] },
      { symbol: 'O', position: [-1.16, 0, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 },
    ],
  },
  {
    id: 'ammonia',
    name: 'Ammonia',
    formula: 'NH3',
    geometry: 'Trigonal Pyramidal (107°)',
    description: 'Pungent nitrogen hydride with a lone electron pair.',
    atoms: [
      { symbol: 'N', position: [0, 0.25, 0] },
      { symbol: 'H', position: [0.94, -0.13, 0] },
      { symbol: 'H', position: [-0.47, -0.13, 0.81] },
      { symbol: 'H', position: [-0.47, -0.13, -0.81] },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
  },
  {
    id: 'ethene',
    name: 'Ethene (Ethylene)',
    formula: 'C2H4',
    geometry: 'Trigonal Planar (120°)',
    description: 'Simplest alkene featuring a rigid carbon-carbon double bond.',
    atoms: [
      { symbol: 'C', position: [-0.67, 0, 0] },
      { symbol: 'C', position: [0.67, 0, 0] },
      { symbol: 'H', position: [-1.23, 0.93, 0] },
      { symbol: 'H', position: [-1.23, -0.93, 0] },
      { symbol: 'H', position: [1.23, 0.93, 0] },
      { symbol: 'H', position: [1.23, -0.93, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 1, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
    ],
  },
  {
    id: 'ethyne',
    name: 'Ethyne (Acetylene)',
    formula: 'C2H2',
    geometry: 'Linear (180°)',
    description: 'Simplest alkyne with a high-energy carbon-carbon triple bond.',
    atoms: [
      { symbol: 'C', position: [-0.60, 0, 0] },
      { symbol: 'C', position: [0.60, 0, 0] },
      { symbol: 'H', position: [-1.66, 0, 0] },
      { symbol: 'H', position: [1.66, 0, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 3 },
      { from: 0, to: 2, order: 1 },
      { from: 1, to: 3, order: 1 },
    ],
  },
  {
    id: 'ethanol',
    name: 'Ethanol',
    formula: 'C2H6O',
    geometry: 'Tetrahedral Chain',
    description: 'Common two-carbon alcohol with a polar hydroxyl (-OH) group.',
    atoms: [
      { symbol: 'C', position: [-1.18, -0.25, 0] },
      { symbol: 'C', position: [0.28, 0.16, 0] },
      { symbol: 'O', position: [1.05, -0.98, 0] },
      { symbol: 'H', position: [-1.79, 0.65, 0] },
      { symbol: 'H', position: [-1.42, -0.84, 0.89] },
      { symbol: 'H', position: [-1.42, -0.84, -0.89] },
      { symbol: 'H', position: [0.52, 0.76, 0.89] },
      { symbol: 'H', position: [0.52, 0.76, -0.89] },
      { symbol: 'H', position: [1.98, -0.72, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 0, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 },
    ],
  },
  {
    id: 'benzene',
    name: 'Benzene',
    formula: 'C6H6',
    geometry: 'Planar Hexagonal Ring',
    description: 'Archetypal aromatic hydrocarbon with delocalized π electrons.',
    atoms: [
      { symbol: 'C', position: [1.40, 0, 0] },
      { symbol: 'C', position: [0.70, 1.21, 0] },
      { symbol: 'C', position: [-0.70, 1.21, 0] },
      { symbol: 'C', position: [-1.40, 0, 0] },
      { symbol: 'C', position: [-0.70, -1.21, 0] },
      { symbol: 'C', position: [0.70, -1.21, 0] },
      { symbol: 'H', position: [2.48, 0, 0] },
      { symbol: 'H', position: [1.24, 2.15, 0] },
      { symbol: 'H', position: [-1.24, 2.15, 0] },
      { symbol: 'H', position: [-2.48, 0, 0] },
      { symbol: 'H', position: [-1.24, -2.15, 0] },
      { symbol: 'H', position: [1.24, -2.15, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 1, to: 2, order: 1 },
      { from: 2, to: 3, order: 2 },
      { from: 3, to: 4, order: 1 },
      { from: 4, to: 5, order: 2 },
      { from: 5, to: 0, order: 1 },
      { from: 0, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 },
      { from: 3, to: 9, order: 1 },
      { from: 4, to: 10, order: 1 },
      { from: 5, to: 11, order: 1 },
    ],
  },
  {
    id: 'formaldehyde',
    name: 'Formaldehyde',
    formula: 'CH2O',
    geometry: 'Trigonal Planar (120°)',
    description: 'Simplest aldehyde with a carbonyl (C=O) functional group.',
    atoms: [
      { symbol: 'C', position: [0, 0, 0] },
      { symbol: 'O', position: [0, 1.21, 0] },
      { symbol: 'H', position: [0.94, -0.58, 0] },
      { symbol: 'H', position: [-0.94, -0.58, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
  },
  {
    id: 'sulfuric-acid',
    name: 'Sulfuric Acid',
    formula: 'H2SO4',
    geometry: 'Tetrahedral Sulfur Center',
    description: 'Strong diprotic mineral acid widely used in industry.',
    atoms: [
      { symbol: 'S', position: [0, 0, 0] },
      { symbol: 'O', position: [0, 1.15, 0.85] },
      { symbol: 'O', position: [0, 1.15, -0.85] },
      { symbol: 'O', position: [1.18, -0.95, 0] },
      { symbol: 'O', position: [-1.18, -0.95, 0] },
      { symbol: 'H', position: [1.95, -0.45, 0.3] },
      { symbol: 'H', position: [-1.95, -0.45, -0.3] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 3, to: 5, order: 1 },
      { from: 4, to: 6, order: 1 },
    ],
  },
  {
    id: 'ozone',
    name: 'Ozone',
    formula: 'O3',
    geometry: 'Bent (116.8°)',
    description: 'Triatomic allotrope of oxygen that absorbs UV radiation.',
    atoms: [
      { symbol: 'O', position: [0, 0.35, 0] },
      { symbol: 'O', position: [1.09, -0.32, 0] },
      { symbol: 'O', position: [-1.09, -0.32, 0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
    ],
  },
];
