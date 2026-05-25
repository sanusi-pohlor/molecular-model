import periodicTable from './periodic-table.json';

type Element = {
  name: string;
  appearance: string | null;
  atomic_mass: number;
  boil: number | null;
  category: string;
  density: number | null;
  discovered_by: string | null;
  melt: number | null;
  molar_heat: number | null;
  named_by: string | null;
  number: number;
  period: number;
  group: number;
  phase: string;
  source: string;
  bohr_model_image: string | null;
  bohr_model_3d: string | null;
  spectral_img: string | null;
  summary: string;
  symbol: string;
  xpos: number;
  ypos: number;
  wxpos: number;
  wypos: number;
  shells: number[];
  electron_configuration: string;
  electron_configuration_semantic: string;
  electron_affinity: number | null;
  electronegativity_pauling: number | null;
  ionization_energies: number[];
  'cpk-hex': string | null;
  image: {
    title: string;
    url: string;
    attribution: string;
  };
  block: string;
};

type PeriodicTable = {
  elements: Element[];
};

const typedPeriodicTable: PeriodicTable = periodicTable;

export const elements = typedPeriodicTable.elements.map((element) => ({
  atomicNumber: element.number,
  symbol: element.symbol,
  name: element.name,
  atomicMass: element.atomic_mass,
  group: element.xpos,
  period: element.ypos,
  category: element.category,
}));