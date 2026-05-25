"use client";

import { elements } from '@/app/lib/periodic-table';

interface PeriodicTableProps {
  onSelectElement: (symbol: string) => void;
}

export default function PeriodicTable({ onSelectElement }: PeriodicTableProps) {
  return (
    <div>
      <div className="grid grid-cols-18 gap-1">
        {elements.map((element) => (
          <div
            key={element.atomicNumber}
            className={`p-2 text-center border rounded-md cursor-pointer hover:bg-gray-200`}
            style={{ gridColumnStart: element.group, gridRowStart: element.period }}
            onClick={() => onSelectElement(element.symbol)}
          >
            <div className="text-xs">{element.atomicNumber}</div>
            <div className="font-bold">{element.symbol}</div>
            <div className="text-xs">{element.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}