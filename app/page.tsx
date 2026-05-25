'use client';

import { useState, useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { molecules, MoleculeData } from './lib/molecules';
import { elements } from './lib/elements';
import PeriodicTable from './components/periodic-table';

export default function Home() {
  const [selectedElements, setSelectedElements] = useState<{ symbol: string; count: number }[]>([]);
  const [selectedNumber, setSelectedNumber] = useState<number>(1);
  const [showPeriodicTable, setShowPeriodicTable] = useState<boolean>(true);

  const handleElementSelect = useCallback((symbol: string) => {
    setSelectedElements(prev => {
      const existingElementIndex = prev.findIndex(el => el.symbol === symbol);
      if (existingElementIndex > -1) {
        const newElements = [...prev];
        newElements[existingElementIndex].count += selectedNumber;
        return newElements;
      } else {
        return [...prev, { symbol, count: selectedNumber }];
      }
    });
  }, [selectedNumber]);

  const handleNumberSelect = useCallback((num: number) => {
    setSelectedNumber(num);
  }, []);

  const clearMolecule = useCallback(() => {
    setSelectedElements([]);
  }, []);

  const moleculeFormula = useMemo(() => {
    return selectedElements.map(el => `${el.symbol}${el.count > 1 ? el.count : ''}`).join('');
  }, [selectedElements]);

  const generateMoleculeData = useMemo((): MoleculeData => {
    const atoms: { symbol: string; position: [number, number, number] }[] = [];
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
  }, [selectedElements, moleculeFormula]);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 1, background: 'rgba(255, 255, 255, 0.7)', padding: '10px', borderRadius: '5px' }}>
        <h2 style={{marginTop: 0}}>Build Your Molecule</h2>
        <div style={{ marginBottom: '10px' }}>
          <p>Current Formula: <strong>{moleculeFormula || 'Empty'}</strong></p>
          <button onClick={clearMolecule} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer' }}>Clear Molecule</button>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <p>Select Quantity:</p>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleNumberSelect(num)}
              style={{
                marginRight: '5px',
                padding: '5px 10px',
                cursor: 'pointer',
                backgroundColor: selectedNumber === num ? 'lightblue' : 'white',
                border: '1px solid gray'
              }}
            >
              {num}
            </button>
          ))}
        </div>
        <button onClick={() => setShowPeriodicTable(!showPeriodicTable)} style={{ marginBottom: '10px', padding: '5px 10px', cursor: 'pointer' }}>
          {showPeriodicTable ? 'Hide Periodic Table' : 'Show Periodic Table'}
        </button>
        {showPeriodicTable && (
          <>
            <button onClick={() => setShowPeriodicTable(!showPeriodicTable)} style={{ marginBottom: '10px', padding: '5px 10px', cursor: 'pointer' }}>
          {showPeriodicTable ? 'Hide Periodic Table' : 'Show Periodic Table'}
        </button>
        {showPeriodicTable && (
          <>
            <h2 style={{marginTop: 0}}>Periodic Table</h2>
            <PeriodicTable onSelectElement={handleElementSelect} />
          </>
        )}
          </>
        )}
      </div>
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <OrbitControls />
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Molecule moleculeData={generateMoleculeData} />
      </Canvas>
    </div>
  );
}

function Molecule({ moleculeData }: { moleculeData: MoleculeData }) {
  return (
    <group scale={[1.5, 1.5, 1.5]}>
      {moleculeData.atoms.map((atom, index) => {
        const element = elements[atom.symbol];
        if (!element) return null; // Skip if element info is not found

        return (
          <Sphere key={index} position={atom.position} args={[element.radius, 32, 32]}>
            <meshStandardMaterial color={element.color} roughness={0.5} metalness={0.1} />
          </Sphere>
        );
      })}
      <Bonds atoms={moleculeData.atoms} />
    </group>
  );
}

interface BondProps {
  atoms: { symbol: string; position: [number, number, number] }[];
}

function Bonds({ atoms }: BondProps) {
  const bonds = useMemo(() => {
    const calculatedBonds: { start: [number, number, number]; end: [number, number, number] }[] = [];

    // Simple bond detection based on common molecular structures
    if (atoms.length === 2) {
      // Diatomic molecule
      calculatedBonds.push({ start: atoms[0].position, end: atoms[1].position });
    } else if (atoms.length === 3) {
      // Triatomic molecule (e.g., H2O, CO2)
      // Assuming central atom is at index 0 or determined by position
      // For H2O-like (bent) or CO2-like (linear) structures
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
  }, [atoms]);

  return (
    <group>
      {bonds.map((bond, index) => {
        const start = new THREE.Vector3(...bond.start);
        const end = new THREE.Vector3(...bond.end);
        const length = start.distanceTo(end);
        const midpoint = new THREE.Vector3().addVectors(start, end).divideScalar(2);

        const orientation = new THREE.Quaternion();
        const yUnit = new THREE.Vector3(0, 1, 0);
        const direction = new THREE.Vector3().subVectors(end, start).normalize();
        orientation.setFromUnitVectors(yUnit, direction);

        return (
          <Cylinder
            key={index}
            args={[0.1, 0.1, length, 8]} // radiusTop, radiusBottom, height, radialSegments
            position={[midpoint.x, midpoint.y, midpoint.z]}
            quaternion={orientation}
          >
            <meshStandardMaterial color="gray" />
          </Cylinder>
        );
      })}
    </group>
  );
}