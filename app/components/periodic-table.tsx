"use client";

import { elements } from '@/app/lib/periodic-table';

interface PeriodicTableProps {
  onSelectElement: (symbol: string) => void;
}

export default function PeriodicTable({ onSelectElement }: PeriodicTableProps) {
  return (
    <div className="w-full overflow-x-auto p-4 rounded-xl bg-white/20 backdrop-blur-lg border border-white/30 shadow-2xl">
      <div 
        className="grid gap-1 min-w-[800px]" 
        style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
      >
        {elements.map((element) => (
          <div
            key={element.atomicNumber}
            className="group relative flex flex-col items-center justify-center p-2 rounded-lg cursor-pointer transition-all duration-300 bg-white/60 hover:bg-indigo-500 hover:text-white hover:shadow-lg border border-white/40 hover:-translate-y-1"
            style={{ gridColumnStart: element.group, gridRowStart: element.period }}
            onClick={() => onSelectElement(element.symbol)}
          >
            <div className="text-[10px] opacity-70 absolute top-1 left-1 font-mono">{element.atomicNumber}</div>
            <div className="font-bold text-lg mt-2">{element.symbol}</div>
            <div className="text-[9px] opacity-80 mt-1 text-center truncate w-full px-1">{element.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}