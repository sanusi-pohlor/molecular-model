import { getElementProps } from './elements';
import { PRESET_MOLECULES, AtomPosition, MoleculeData } from './molecules';

export type { AtomPosition, MoleculeData };

export interface SelectedElement {
  symbol: string;
  count: number;
}

export interface Bond {
  start: [number, number, number];
  end: [number, number, number];
  order: 1 | 2 | 3;
}

/**
 * Generates a canonical Hill-system key (C first, then H, then alphabetical)
 * so element selection order doesn't break preset matching.
 */
export function getCanonicalFormula(selectedElements: SelectedElement[]): string {
  const counts: Record<string, number> = {};
  for (const el of selectedElements) {
    if (el.count > 0) {
      counts[el.symbol] = (counts[el.symbol] || 0) + el.count;
    }
  }
  const symbols = Object.keys(counts);
  if (symbols.length === 0) return '';

  const hasCarbon = 'C' in counts;
  symbols.sort((a, b) => {
    if (hasCarbon) {
      if (a === 'C') return -1;
      if (b === 'C') return 1;
      if (a === 'H') return -1;
      if (b === 'H') return 1;
    }
    return a.localeCompare(b);
  });

  return symbols.map((sym) => `${sym}${counts[sym] > 1 ? counts[sym] : ''}`).join('');
}

const PRESETS_BY_CANONICAL: Record<string, MoleculeData> = Object.fromEntries(
  PRESET_MOLECULES.map((mol) => {
    const counts: Record<string, number> = {};
    for (const a of mol.atoms) {
      counts[a.symbol] = (counts[a.symbol] || 0) + 1;
    }
    const key = getCanonicalFormula(
      Object.entries(counts).map(([symbol, count]) => ({ symbol, count }))
    );
    return [key, mol];
  })
);

export function moleculeToSelectedElements(mol: MoleculeData): SelectedElement[] {
  const counts: Record<string, number> = {};
  for (const a of mol.atoms) {
    counts[a.symbol] = (counts[a.symbol] || 0) + 1;
  }
  return Object.entries(counts).map(([symbol, count]) => ({ symbol, count }));
}

export function generateMoleculeData(
  selectedElements: SelectedElement[],
  moleculeFormula: string
): MoleculeData {
  const active = selectedElements.filter((el) => el.count > 0);
  if (active.length === 0) {
    return { name: 'Empty Canvas', formula: '', atoms: [], bonds: [] };
  }

  // 1. Check if the selected composition matches any known preset molecule (order-independent!)
  const canonical = getCanonicalFormula(active);
  if (PRESETS_BY_CANONICAL[canonical]) {
    return PRESETS_BY_CANONICAL[canonical];
  }

  // 2. Flatten atoms, placing the best central atom first (prefer C, N, O, S, P, or lowest count > 0)
  const sortedElements = [...active].sort((a, b) => {
    if (a.count !== b.count) return a.count - b.count;
    const priority = (s: string) =>
      s === 'C' ? 0 : s === 'N' ? 1 : s === 'S' ? 2 : s === 'P' ? 3 : s === 'O' ? 4 : s === 'H' ? 99 : 10;
    return priority(a.symbol) - priority(b.symbol);
  });

  const symbols: string[] = [];
  for (const el of sortedElements) {
    for (let i = 0; i < el.count; i++) {
      symbols.push(el.symbol);
    }
  }

  const total = symbols.length;
  const bondLength = 1.5;
  const atoms: AtomPosition[] = [];
  const bonds: { from: number; to: number; order?: 1 | 2 | 3 }[] = [];
  let geometry = 'Custom 3D Structure';

  if (total === 1) {
    geometry = 'Monoatomic';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
  } else if (total === 2) {
    geometry = 'Linear (Diatomic)';
    atoms.push({ symbol: symbols[0], position: [-bondLength / 2, 0, 0] });
    atoms.push({ symbol: symbols[1], position: [bondLength / 2, 0, 0] });
    const order: 1 | 2 | 3 =
      symbols[0] === 'N' && symbols[1] === 'N'
        ? 3
        : symbols[0] === 'O' && symbols[1] === 'O'
          ? 2
          : 1;
    bonds.push({ from: 0, to: 1, order });
  } else if (total === 3) {
    geometry = 'Linear (Triatomic)';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    atoms.push({ symbol: symbols[1], position: [bondLength, 0, 0] });
    atoms.push({ symbol: symbols[2], position: [-bondLength, 0, 0] });
    bonds.push({ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 });
  } else if (total === 4) {
    geometry = 'Trigonal Planar';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3;
      atoms.push({
        symbol: symbols[i + 1],
        position: [bondLength * Math.cos(angle), bondLength * Math.sin(angle), 0],
      });
      bonds.push({ from: 0, to: i + 1, order: 1 });
    }
  } else if (total === 5) {
    geometry = 'Tetrahedral';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    const dirs: [number, number, number][] = [
      [1, 1, 1],
      [-1, -1, 1],
      [-1, 1, -1],
      [1, -1, -1],
    ];
    const scale = bondLength / Math.sqrt(3);
    dirs.forEach((d, i) => {
      atoms.push({ symbol: symbols[i + 1], position: [d[0] * scale, d[1] * scale, d[2] * scale] });
      bonds.push({ from: 0, to: i + 1, order: 1 });
    });
  } else if (total === 6) {
    geometry = 'Trigonal Bipyramidal';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    const dirs: [number, number, number][] = [
      [0, bondLength, 0],
      [0, -bondLength, 0],
      [bondLength, 0, 0],
      [-bondLength * 0.5, 0, bondLength * 0.866],
      [-bondLength * 0.5, 0, -bondLength * 0.866],
    ];
    dirs.forEach((pos, i) => {
      atoms.push({ symbol: symbols[i + 1], position: pos });
      bonds.push({ from: 0, to: i + 1, order: 1 });
    });
  } else if (total === 7) {
    geometry = 'Octahedral';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    const dirs: [number, number, number][] = [
      [bondLength, 0, 0],
      [-bondLength, 0, 0],
      [0, bondLength, 0],
      [0, -bondLength, 0],
      [0, 0, bondLength],
      [0, 0, -bondLength],
    ];
    dirs.forEach((pos, i) => {
      atoms.push({ symbol: symbols[i + 1], position: pos });
      bonds.push({ from: 0, to: i + 1, order: 1 });
    });
  } else {
    // 8+ atoms: 3D Fibonacci sphere shell around central atom for clean, non-overlapping 3D geometry
    geometry = '3D Cluster';
    atoms.push({ symbol: symbols[0], position: [0, 0, 0] });
    const outerCount = total - 1;
    const shellRadius = Math.max(1.6, 1.15 + Math.cbrt(outerCount) * 0.55);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < outerCount; i++) {
      const y = 1 - (i / Math.max(1, outerCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      atoms.push({
        symbol: symbols[i + 1],
        position: [
          Math.cos(theta) * r * shellRadius,
          y * shellRadius,
          Math.sin(theta) * r * shellRadius,
        ],
      });
      bonds.push({ from: 0, to: i + 1, order: 1 });
    }
  }

  return {
    name: 'Custom Molecule',
    formula: canonical || moleculeFormula,
    geometry,
    atoms,
    bonds,
  };
}

export function calculateBonds(moleculeData: MoleculeData): Bond[] {
  const { atoms, bonds } = moleculeData;
  if (bonds && bonds.length > 0) {
    return bonds
      .filter((b) => atoms[b.from] && atoms[b.to])
      .map((b) => ({
        start: atoms[b.from].position,
        end: atoms[b.to].position,
        order: b.order ?? 1,
      }));
  }

  // Fallback distance-based bonding
  const calculated: Bond[] = [];
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i].position;
      const b = atoms[j].position;
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (dist > 0.4 && dist < 1.9) {
        calculated.push({ start: a, end: b, order: 1 });
      }
    }
  }
  return calculated;
}

export function calculateMolarMass(atoms: AtomPosition[]): number {
  return atoms.reduce((sum, atom) => sum + getElementProps(atom.symbol).atomicMass, 0);
}

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export function formatFormulaSubscript(formula: string): string {
  return formula.replace(/\d/g, (digit) => SUBSCRIPT_MAP[digit] ?? digit);
}
