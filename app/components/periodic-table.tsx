'use client';

import { useMemo, useState } from 'react';
import { elements, PeriodicElement } from '@/app/lib/periodic-table';

interface PeriodicTableProps {
  onSelectElement: (symbol: string) => void;
  onClose?: () => void;
}

function getCategoryStyle(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('noble gas')) return 'bg-cyan-500/20 border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/50';
  if (c.includes('alkali metal')) return 'bg-rose-500/20 border-rose-400/40 text-rose-100 hover:bg-rose-500/50';
  if (c.includes('alkaline earth')) return 'bg-orange-500/20 border-orange-400/40 text-orange-100 hover:bg-orange-500/50';
  if (c.includes('metalloid')) return 'bg-teal-500/20 border-teal-400/40 text-teal-100 hover:bg-teal-500/50';
  if (c.includes('nonmetal')) return 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100 hover:bg-emerald-500/50';
  if (c.includes('lanthanide')) return 'bg-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-100 hover:bg-fuchsia-500/50';
  if (c.includes('actinide')) return 'bg-pink-500/20 border-pink-400/40 text-pink-100 hover:bg-pink-500/50';
  if (c.includes('transition')) return 'bg-indigo-500/20 border-indigo-400/40 text-indigo-100 hover:bg-indigo-500/50';
  if (c.includes('post-transition')) return 'bg-sky-500/20 border-sky-400/40 text-sky-100 hover:bg-sky-500/50';
  return 'bg-slate-500/20 border-slate-400/40 text-slate-100 hover:bg-slate-500/50';
}

export default function PeriodicTable({ onSelectElement, onClose }: PeriodicTableProps) {
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<PeriodicElement | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const matchedSymbols = useMemo(() => {
    if (!normalizedQuery) return null;
    return new Set(
      elements
        .filter(
          (el) =>
            el.symbol.toLowerCase().includes(normalizedQuery) ||
            el.name.toLowerCase().includes(normalizedQuery) ||
            String(el.atomicNumber) === normalizedQuery ||
            el.category.toLowerCase().includes(normalizedQuery)
        )
        .map((el) => el.symbol)
    );
  }, [normalizedQuery]);

  return (
    <div className="w-full flex flex-col gap-3 text-white">
      {/* Top Bar: Search & Hovered Element Preview */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[220px]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search element (e.g. Carbon, Fe, 79, noble gas)..."
            className="w-full max-w-sm px-3.5 py-2 rounded-xl bg-slate-900/70 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400/60"
          />
          {hovered ? (
            <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">
              <span className="font-mono text-emerald-400 font-bold">#{hovered.atomicNumber}</span>
              <span className="font-bold text-white">{hovered.name} ({hovered.symbol})</span>
              <span className="text-slate-300">{hovered.atomicMass.toFixed(3)} u</span>
              <span className="text-slate-400 capitalize">{hovered.category}</span>
            </div>
          ) : (
            <span className="hidden md:inline text-xs text-slate-400">
              Click any element to add it to your molecule
            </span>
          )}
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold border border-white/15 transition-colors cursor-pointer"
          >
            Close (Esc)
          </button>
        )}
      </div>

      {/* Periodic Table Grid */}
      <div className="w-full overflow-x-auto pb-2">
        <div
          className="grid gap-1 min-w-[920px]"
          style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
        >
          {elements.map((element) => {
            const isMatch = !matchedSymbols || matchedSymbols.has(element.symbol);
            return (
              <button
                key={element.atomicNumber}
                type="button"
                onClick={() => onSelectElement(element.symbol)}
                onMouseEnter={() => setHovered(element)}
                onMouseLeave={() => setHovered(null)}
                style={{ gridColumnStart: element.group, gridRowStart: element.period }}
                className={`group relative flex flex-col items-center justify-center py-1.5 px-1 rounded-lg cursor-pointer transition-all duration-150 border ${getCategoryStyle(
                  element.category
                )} ${
                  isMatch
                    ? 'opacity-100 hover:scale-110 hover:z-10 hover:shadow-lg'
                    : 'opacity-20 scale-95'
                }`}
                title={`${element.name} (${element.symbol}) — ${element.atomicMass.toFixed(2)} u`}
              >
                <span className="text-[9px] opacity-75 absolute top-0.5 left-1 font-mono leading-none">
                  {element.atomicNumber}
                </span>
                <span className="font-bold text-sm mt-2 leading-tight">{element.symbol}</span>
                <span className="text-[8px] opacity-80 truncate w-full text-center leading-tight">
                  {element.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
