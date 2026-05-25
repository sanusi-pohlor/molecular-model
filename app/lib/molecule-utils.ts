export interface SelectedElement {
  symbol: string;
  count: number;
}

export interface AtomPosition {
  symbol: string;
  position: [number, number, number];
}

export interface MoleculeData {
  name: string;
  formula: string;
  atoms: AtomPosition[];
}

export interface Bond {
  start: [number, number, number];
  end: [number, number, number];
}

export function generateMoleculeData(selectedElements: SelectedElement[], moleculeFormula: string): MoleculeData {
  const atoms: AtomPosition[] = [];
  const bondLength = 1.5; // Approximate bond length

  if (selectedElements.length === 1 && selectedElements[0].count === 1) {
    // Single atom
    atoms.push({ symbol: selectedElements[0].symbol, position: [0, 0, 0] });
  } else if (selectedElements.length === 2 && selectedElements[0].count === 1 && selectedElements[1].count === 1) {
    // Diatomic molecule (e.g., O2, N2, HCl)
    atoms.push({ symbol: selectedElements[0].symbol, position: [-bondLength / 2, 0, 0] });
    atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength / 2, 0, 0] });
  } else if (selectedElements.length === 1 && selectedElements[0].count === 2) {
    // Diatomic molecule of same element (e.g., H2)
    atoms.push({ symbol: selectedElements[0].symbol, position: [-bondLength / 2, 0, 0] });
    atoms.push({ symbol: selectedElements[0].symbol, position: [bondLength / 2, 0, 0] });
  } else if (selectedElements.length === 2 && selectedElements[0].count === 1 && selectedElements[1].count === 2) {
    // Triatomic molecule (e.g., H2O - bent, CO2 - linear)
    if (selectedElements[0].symbol === 'O' && selectedElements[1].symbol === 'H') {
      // Water (bent)
      atoms.push({ symbol: 'O', position: [0, 0, 0] });
      atoms.push({ symbol: 'H', position: [0.76, -0.59, 0] });
      atoms.push({ symbol: 'H', position: [-0.76, -0.59, 0] });
    } else if (selectedElements[0].symbol === 'C' && selectedElements[1].symbol === 'O') {
      // Carbon Dioxide (linear)
      atoms.push({ symbol: 'C', position: [0, 0, 0] });
      atoms.push({ symbol: 'O', position: [bondLength, 0, 0] });
      atoms.push({ symbol: 'O', position: [-bondLength, 0, 0] });
    } else {
      // Default linear for other triatomic
      atoms.push({ symbol: selectedElements[0].symbol, position: [0, 0, 0] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength, 0, 0] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [-bondLength, 0, 0] });
    }
  } else if (selectedElements.length === 2 && selectedElements[0].count === 1 && selectedElements[1].count === 3) {
    // Tetrahedral (e.g., NH3 - trigonal pyramidal)
    if (selectedElements[0].symbol === 'N' && selectedElements[1].symbol === 'H') {
      atoms.push({ symbol: 'N', position: [0, 0, 0] });
      atoms.push({ symbol: 'H', position: [0.94, -0.38, 0] });
      atoms.push({ symbol: 'H', position: [-0.47, -0.38, 0.81] });
      atoms.push({ symbol: 'H', position: [-0.47, -0.38, -0.81] });
    } else {
      // Default simple tetrahedral
      atoms.push({ symbol: selectedElements[0].symbol, position: [0, 0, 0] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength * Math.cos(Math.PI / 6), bondLength * Math.sin(Math.PI / 6), 0] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [-bondLength * Math.cos(Math.PI / 6), bondLength * Math.sin(Math.PI / 6), 0] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [0, -bondLength, 0] });
    }
  } else if (selectedElements.length === 2 && selectedElements[0].count === 1 && selectedElements[1].count === 4) {
    // Methane (tetrahedral)
    if (selectedElements[0].symbol === 'C' && selectedElements[1].symbol === 'H') {
      atoms.push({ symbol: 'C', position: [0, 0, 0] });
      atoms.push({ symbol: 'H', position: [0.63, 0.63, 0.63] });
      atoms.push({ symbol: 'H', position: [-0.63, -0.63, 0.63] });
      atoms.push({ symbol: 'H', position: [-0.63, 0.63, -0.63] });
      atoms.push({ symbol: 'H', position: [0.63, -0.63, -0.63] });
    } else {
      // Default simple tetrahedral
      atoms.push({ symbol: selectedElements[0].symbol, position: [0, 0, 0] });
      const angle = Math.acos(-1 / 3); // Tetrahedral angle
      atoms.push({ symbol: selectedElements[1].symbol, position: [0, 0, bondLength] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength * Math.sin(angle), 0, bondLength * Math.cos(angle)] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength * Math.sin(angle) * Math.cos(2 * Math.PI / 3), bondLength * Math.sin(angle) * Math.sin(2 * Math.PI / 3), bondLength * Math.cos(angle)] });
      atoms.push({ symbol: selectedElements[1].symbol, position: [bondLength * Math.sin(angle) * Math.cos(4 * Math.PI / 3), bondLength * Math.sin(angle) * Math.sin(4 * Math.PI / 3), bondLength * Math.cos(angle)] });
    }
  } else {
    // Fallback to simple linear arrangement for complex or unhandled cases
    let currentX = 0;
    selectedElements.forEach(el => {
      for (let i = 0; i < el.count; i++) {
        atoms.push({ symbol: el.symbol, position: [currentX, 0, 0] });
        currentX += 0.8; // Simple spacing
      }
    });
  }

  return { name: 'Custom Molecule', formula: moleculeFormula, atoms };
}

export function calculateBonds(atoms: AtomPosition[]): Bond[] {
  const calculatedBonds: Bond[] = [];

  // Simple bond detection based on common molecular structures
  if (atoms.length === 2) {
    // Diatomic molecule
    calculatedBonds.push({ start: atoms[0].position, end: atoms[1].position });
  } else if (atoms.length === 3) {
    // Triatomic molecule (e.g., H2O, CO2)
    // Assuming central atom is at index 0 or determined by position
    calculatedBonds.push({ start: atoms[0].position, end: atoms[1].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[2].position });
  } else if (atoms.length === 4) {
    // Triatomic pyramidal (e.g., NH3)
    calculatedBonds.push({ start: atoms[0].position, end: atoms[1].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[2].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[3].position });
  } else if (atoms.length === 5) {
    // Tetrahedral (e.g., CH4)
    calculatedBonds.push({ start: atoms[0].position, end: atoms[1].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[2].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[3].position });
    calculatedBonds.push({ start: atoms[0].position, end: atoms[4].position });
  }

  return calculatedBonds;
}
