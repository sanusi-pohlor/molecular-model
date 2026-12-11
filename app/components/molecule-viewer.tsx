'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Cylinder, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { getElementProps } from '@/app/lib/elements';
import { calculateBonds, MoleculeData } from '@/app/lib/molecule-utils';

export type ViewMode = 'ball-and-stick' | 'space-filling' | 'stick';

interface MoleculeViewerProps {
  moleculeData: MoleculeData;
  viewMode: ViewMode;
  autoRotate: boolean;
  showLabels: boolean;
  resetKey: number;
}

export default function MoleculeViewer({
  moleculeData,
  viewMode,
  autoRotate,
  showLabels,
  resetKey,
}: MoleculeViewerProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 8], fov: 45 }}
      dpr={[1, 2]}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <OrbitControls
        key={resetKey}
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate}
        autoRotateSpeed={1.6}
        minDistance={2.5}
        maxDistance={22}
      />

      {/* Studio 3-point lighting (no external network HDRI dependency) */}
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#e0e7ff', '#1e1b4b', 0.6]} />
      <directionalLight position={[8, 10, 8]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[-8, -4, -6]} intensity={0.6} color="#93c5fd" />
      <pointLight position={[0, -6, 6]} intensity={0.5} color="#c084fc" />

      <MoleculeGroup
        moleculeData={moleculeData}
        viewMode={viewMode}
        showLabels={showLabels}
      />

      <ContactShadows
        position={[0, -3.2, 0]}
        opacity={0.35}
        scale={14}
        blur={2.4}
        far={6}
        color="#020617"
      />
    </Canvas>
  );
}

function MoleculeGroup({
  moleculeData,
  viewMode,
  showLabels,
}: {
  moleculeData: MoleculeData;
  viewMode: ViewMode;
  showLabels: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Subtle breathing float animation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.08;
    }
  });

  // Auto-center the molecule around [0, 0, 0]
  const centerOffset = useMemo<[number, number, number]>(() => {
    if (moleculeData.atoms.length === 0) return [0, 0, 0];
    let sx = 0, sy = 0, sz = 0;
    for (const a of moleculeData.atoms) {
      sx += a.position[0];
      sy += a.position[1];
      sz += a.position[2];
    }
    const n = moleculeData.atoms.length;
    return [-sx / n, -sy / n, -sz / n];
  }, [moleculeData.atoms]);

  const bonds = useMemo(() => calculateBonds(moleculeData), [moleculeData]);

  if (moleculeData.atoms.length === 0) {
    return null;
  }

  return (
    <group ref={groupRef} scale={[1.35, 1.35, 1.35]}>
      <group position={centerOffset}>
        {moleculeData.atoms.map((atom, index) => {
          const props = getElementProps(atom.symbol);
          const isHovered = hoveredIndex === index;
          const baseRadius =
            viewMode === 'space-filling'
              ? props.vdwRadius
              : viewMode === 'stick'
                ? 0.16
                : props.radius;

          const radius = isHovered ? baseRadius * 1.12 : baseRadius;

          return (
            <group key={`${atom.symbol}-${index}`} position={atom.position}>
              <Sphere
                args={[radius, 36, 36]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredIndex(index);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredIndex((prev) => (prev === index ? null : prev));
                }}
              >
                <meshPhysicalMaterial
                  color={props.color}
                  roughness={0.18}
                  metalness={0.15}
                  clearcoat={0.75}
                  clearcoatRoughness={0.18}
                  emissive={isHovered ? props.color : '#000000'}
                  emissiveIntensity={isHovered ? 0.25 : 0}
                />
              </Sphere>

              {(showLabels || isHovered) && (
                <Html
                  position={[0, radius + 0.18, 0]}
                  center
                  distanceFactor={8}
                  style={{ pointerEvents: 'none' }}
                >
                  <div
                    className={`px-2 py-0.5 rounded-md text-xs font-bold whitespace-nowrap select-none shadow-lg border backdrop-blur-md transition-all ${
                      isHovered
                        ? 'bg-slate-900/90 text-white border-emerald-400/60 scale-105'
                        : 'bg-slate-950/70 text-slate-100 border-white/20'
                    }`}
                  >
                    <span>{props.symbol}</span>
                    {isHovered && (
                      <span className="ml-1.5 font-normal text-slate-300 text-[10px]">
                        {props.name} · {props.atomicMass.toFixed(2)} u
                      </span>
                    )}
                  </div>
                </Html>
              )}
            </group>
          );
        })}

        {viewMode !== 'space-filling' && (
          <BondsGroup bonds={bonds} isStickMode={viewMode === 'stick'} />
        )}
      </group>
    </group>
  );
}

function BondsGroup({
  bonds,
  isStickMode,
}: {
  bonds: ReturnType<typeof calculateBonds>;
  isStickMode: boolean;
}) {
  const bondRadius = isStickMode ? 0.12 : 0.065;

  return (
    <group>
      {bonds.map((bond, index) => {
        const start = new THREE.Vector3(...bond.start);
        const end = new THREE.Vector3(...bond.end);
        const length = start.distanceTo(end);
        if (length < 0.001) return null;

        const midpoint = new THREE.Vector3().addVectors(start, end).divideScalar(2);
        const direction = new THREE.Vector3().subVectors(end, start).normalize();
        const orientation = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction
        );

        // Compute a perpendicular offset vector for double / triple bonds
        const refVec =
          Math.abs(direction.y) < 0.9
            ? new THREE.Vector3(0, 1, 0)
            : new THREE.Vector3(1, 0, 0);
        const perp = new THREE.Vector3().crossVectors(direction, refVec).normalize();

        const offsets: number[] =
          bond.order === 3
            ? [-0.14, 0, 0.14]
            : bond.order === 2
              ? [-0.09, 0.09]
              : [0];

        const cylRadius = bond.order > 1 ? bondRadius * 0.72 : bondRadius;

        return (
          <group key={index}>
            {offsets.map((offset, subIdx) => {
              const pos = midpoint.clone().addScaledVector(perp, offset);
              return (
                <Cylinder
                  key={subIdx}
                  args={[cylRadius, cylRadius, length, 16]}
                  position={[pos.x, pos.y, pos.z]}
                  quaternion={orientation}
                >
                  <meshStandardMaterial
                    color="#cbd5e1"
                    roughness={0.35}
                    metalness={0.55}
                  />
                </Cylinder>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
