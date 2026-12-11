import periodicTable from './periodic-table.json';

interface RawElement {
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
  block: string;
}

interface PeriodicTableData {
  elements: RawElement[];
}

export interface PeriodicElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: number;
  group: number;
  period: number;
  category: string;
  phase: string;
  cpkHex: string | null;
  electronegativity: number | null;
  electronConfiguration: string;
  summary: string;
}

const typedPeriodicTable = periodicTable as unknown as PeriodicTableData;

export const elements: PeriodicElement[] = typedPeriodicTable.elements.map((element) => ({
  atomicNumber: element.number,
  symbol: element.symbol,
  name: element.name,
  atomicMass: element.atomic_mass,
  group: element.xpos,
  period: element.ypos,
  category: element.category,
  phase: element.phase,
  cpkHex: element['cpk-hex'],
  electronegativity: element.electronegativity_pauling,
  electronConfiguration: element.electron_configuration_semantic,
  summary: element.summary,
}));

export const elementsBySymbol: Record<string, PeriodicElement> = Object.fromEntries(
  elements.map((el) => [el.symbol, el])
);
