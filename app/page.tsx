'use client';

import { useState, useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import PeriodicTable from './components/periodic-table';
import { getElementProps } from './lib/elements';
import { generateMoleculeData, calculateBonds, SelectedElement, MoleculeData, AtomPosition } from './lib/molecule-utils';

export default function Home() {
  const [selectedElements, setSelectedElements] = useState<SelectedElement[]>([]);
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

  const moleculeData = useMemo(() => {
    return generateMoleculeData(selectedElements, moleculeFormula);
  }, [selectedElements, moleculeFormula]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-slate-800">
      
      {/* Glassmorphism Control Panel */}
      <div className="absolute top-6 left-6 z-10 w-[400px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] p-6 flex flex-col gap-6 text-white">
        
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 tracking-tight">Molecular Builder</h1>
          <p className="text-sm text-slate-300 mt-1">Design and visualize 3D molecular structures.</p>
        </div>

        <div className="bg-black/20 rounded-xl p-4 border border-white/10">
          <p className="text-sm text-slate-400 uppercase tracking-wider font-semibold mb-1">Current Formula</p>
          <div className="flex justify-between items-center">
            <span className="text-2xl font-mono font-bold text-emerald-400">{moleculeFormula || 'Empty'}</span>
            <button 
              onClick={clearMolecule} 
              className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-200 text-xs font-semibold rounded-lg transition-all border border-red-500/30"
            >
              Clear
            </button>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold mb-3 text-slate-300">Multiplier Quantity:</p>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                onClick={() => handleNumberSelect(num)}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 border ${
                  selectedNumber === num 
                    ? 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] scale-110' 
                    : 'bg-white/5 border-white/20 text-slate-300 hover:bg-white/20'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-white/10">
          <button 
            onClick={() => setShowPeriodicTable(!showPeriodicTable)} 
            className="w-full py-3 rounded-xl font-bold transition-all duration-300 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 shadow-lg"
          >
            {showPeriodicTable ? 'Hide Periodic Table' : 'Show Periodic Table'}
          </button>
        </div>

        {/* Periodic Table Section */}
        <div className={`transition-all duration-500 ease-in-out ${showPeriodicTable ? 'opacity-100 max-h-[800px]' : 'opacity-0 max-h-0 overflow-hidden'}`}>
          {showPeriodicTable && (
            <div className="mt-2">
              <PeriodicTable onSelectElement={handleElementSelect} />
            </div>
          )}
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }} className="w-full h-full">
        <OrbitControls enableDamping dampingFactor={0.05} />
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#a0c0ff" />
        <Molecule moleculeData={moleculeData} />
      </Canvas>
    </div>
  );
}

function Molecule({ moleculeData }: { moleculeData: MoleculeData }) {
  return (
    <group scale={[1.5, 1.5, 1.5]}>
      {moleculeData.atoms.map((atom, index) => {
        const elementProps = getElementProps(atom.symbol);

        return (
          <Sphere key={index} position={atom.position} args={[elementProps.radius, 32, 32]}>
            <meshStandardMaterial 
              color={elementProps.color} 
              roughness={0.2} 
              metalness={0.3} 
              clearcoat={0.8}
              clearcoatRoughness={0.2}
            />
          </Sphere>
        );
      })}
      <Bonds atoms={moleculeData.atoms} />
    </group>
  );
}

interface BondProps {
  atoms: AtomPosition[];
}

function Bonds({ atoms }: BondProps) {
  const bonds = useMemo(() => calculateBonds(atoms), [atoms]);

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
            args={[0.08, 0.08, length, 16]} 
            position={[midpoint.x, midpoint.y, midpoint.z]}
            quaternion={orientation}
          >
            <meshStandardMaterial 
              color="#e2e8f0" 
              roughness={0.4} 
              metalness={0.6} 
            />
          </Cylinder>
        );
      })}
    </group>
  );
}