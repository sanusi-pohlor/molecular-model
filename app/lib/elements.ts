import { elementsBySymbol } from './periodic-table';

export interface ElementVisualProps {
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number;
  category: string;
  color: string;
  radius: number;     // Ball-and-stick radius (scaled)
  vdwRadius: number;  // Space-filling (Van der Waals) radius (scaled)
}

// Curated CPK-inspired colors for common elements (high contrast & vibrant in 3D)
const CPK_OVERRIDES: Record<string, { color: string; radius: number; vdwRadius: number }> = {
  H:  { color: '#f8fafc', radius: 0.30, vdwRadius: 0.72 },
  C:  { color: '#334155', radius: 0.52, vdwRadius: 1.02 },
  N:  { color: '#3b82f6', radius: 0.48, vdwRadius: 0.93 },
  O:  { color: '#ef4444', radius: 0.46, vdwRadius: 0.91 },
  F:  { color: '#84cc16', radius: 0.42, vdwRadius: 0.88 },
  P:  { color: '#f97316', radius: 0.62, vdwRadius: 1.08 },
  S:  { color: '#eab308', radius: 0.60, vdwRadius: 1.08 },
  Cl: { color: '#22c55e', radius: 0.58, vdwRadius: 1.05 },
  Br: { color: '#991b1b', radius: 0.66, vdwRadius: 1.11 },
  I:  { color: '#7e22ce', radius: 0.74, vdwRadius: 1.19 },
  Na: { color: '#8b5cf6', radius: 0.72, vdwRadius: 1.36 },
  K:  { color: '#a855f7', radius: 0.82, vdwRadius: 1.65 },
  Ca: { color: '#10b981', radius: 0.76, vdwRadius: 1.38 },
  Mg: { color: '#34d399', radius: 0.68, vdwRadius: 1.04 },
  Fe: { color: '#d97706', radius: 0.68, vdwRadius: 1.22 },
  Cu: { color: '#b45309', radius: 0.66, vdwRadius: 1.18 },
  Zn: { color: '#64748b', radius: 0.64, vdwRadius: 1.14 },
  Si: { color: '#d6d3d1', radius: 0.64, vdwRadius: 1.26 },
  B:  { color: '#fb7185', radius: 0.52, vdwRadius: 1.15 },
  He: { color: '#67e8f9', radius: 0.32, vdwRadius: 0.84 },
  Ne: { color: '#38bdf8', radius: 0.38, vdwRadius: 0.92 },
  Ar: { color: '#0ea5e9', radius: 0.56, vdwRadius: 1.13 },
};

export const elements = CPK_OVERRIDES;

export function getElementProps(symbol: string): ElementVisualProps {
  const ptElement = elementsBySymbol[symbol];
  const override = CPK_OVERRIDES[symbol];

  let color = override?.color;
  if (!color && ptElement?.cpkHex) {
    color = `#${ptElement.cpkHex}`;
  }
  if (!color) {
    let hash = 0;
    for (let i = 0; i < symbol.length; i++) {
      hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
    }
    color = `#${((hash & 0x00ffffff) | 0x404040).toString(16).padStart(6, '0')}`;
  }

  // Estimate radius from atomic number if not explicitly overridden
  const atomicNumber = ptElement?.atomicNumber ?? 12;
  const fallbackRadius = Math.min(0.85, 0.38 + Math.log10(atomicNumber + 1) * 0.22);
  const fallbackVdw = fallbackRadius * 1.85;

  return {
    symbol,
    name: ptElement?.name ?? symbol,
    atomicNumber,
    atomicMass: ptElement?.atomicMass ?? 12,
    category: ptElement?.category ?? 'unknown',
    color,
    radius: override?.radius ?? fallbackRadius,
    vdwRadius: override?.vdwRadius ?? fallbackVdw,
  };
}
