'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import PeriodicTable from './components/periodic-table';
import MoleculeViewer, { ViewMode } from './components/molecule-viewer';
import { getElementProps } from './lib/elements';
import { PRESET_MOLECULES, MoleculeData } from './lib/molecules';
import {
  generateMoleculeData,
  calculateBonds,
  calculateMolarMass,
  formatFormulaSubscript,
  getCanonicalFormula,
  moleculeToSelectedElements,
  SelectedElement,
} from './lib/molecule-utils';

const QUICK_ELEMENTS = ['H', 'C', 'N', 'O', 'S', 'P', 'Cl', 'F', 'Na'];

export default function Home() {
  // Start with Water (H2O) so the 3D scene is immediately alive
  const [selectedElements, setSelectedElements] = useState<SelectedElement[]>([
    { symbol: 'H', count: 2 },
    { symbol: 'O', count: 1 },
  ]);
  const [selectedNumber, setSelectedNumber] = useState<number>(1);
  const [showPeriodicTable, setShowPeriodicTable] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewMode>('ball-and-stick');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(false);
  const [resetKey, setResetKey] = useState<number>(0);
  const [panelCollapsed, setPanelCollapsed] = useState<boolean>(false);

  // Close Periodic Table modal on Escape
  useEffect(() => {
    if (!showPeriodicTable) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPeriodicTable(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPeriodicTable]);

  // Immutable state update (fixes React Strict Mode double-mutation bug)
  const handleElementSelect = useCallback(
    (symbol: string) => {
      setSelectedElements((prev) => {
        const idx = prev.findIndex((el) => el.symbol === symbol);
        if (idx > -1) {
          return prev.map((el, i) =>
            i === idx ? { ...el, count: el.count + selectedNumber } : el
          );
        }
        return [...prev, { symbol, count: selectedNumber }];
      });
    },
    [selectedNumber]
  );

  const handleAdjustCount = useCallback((symbol: string, delta: number) => {
    setSelectedElements((prev) =>
      prev
        .map((el) =>
          el.symbol === symbol ? { ...el, count: el.count + delta } : el
        )
        .filter((el) => el.count > 0)
    );
  }, []);

  const handleRemoveElement = useCallback((symbol: string) => {
    setSelectedElements((prev) => prev.filter((el) => el.symbol !== symbol));
  }, []);

  const handleSelectPreset = useCallback((preset: MoleculeData) => {
    setSelectedElements(moleculeToSelectedElements(preset));
  }, []);

  const clearMolecule = useCallback(() => {
    setSelectedElements([]);
  }, []);

  const canonicalFormula = useMemo(
    () => getCanonicalFormula(selectedElements),
    [selectedElements]
  );

  const moleculeData = useMemo(
    () => generateMoleculeData(selectedElements, canonicalFormula),
    [selectedElements, canonicalFormula]
  );

  const bondCount = useMemo(() => calculateBonds(moleculeData).length, [moleculeData]);
  const molarMass = useMemo(
    () => calculateMolarMass(moleculeData.atoms),
    [moleculeData.atoms]
  );

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black text-white">
      {/* 3D Interactive Canvas */}
      <div className="absolute inset-0">
        <MoleculeViewer
          moleculeData={moleculeData}
          viewMode={viewMode}
          autoRotate={autoRotate}
          showLabels={showLabels}
          resetKey={resetKey}
        />
      </div>

      {/* Empty State Overlay */}
      {moleculeData.atoms.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="px-6 py-4 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-white/10 text-center">
            <p className="text-lg font-semibold text-slate-200">Canvas is Empty</p>
            <p className="text-sm text-slate-400 mt-1">
              Pick a preset molecule or add elements from the builder panel.
            </p>
          </div>
        </div>
      )}

      {/* Left Glassmorphism Control Panel */}
      <aside
        className={`absolute top-4 left-4 z-20 transition-all duration-300 ${
          panelCollapsed ? 'w-auto' : 'w-[360px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]'
        }`}
      >
        <div className="rounded-2xl bg-slate-950/65 backdrop-blur-xl border border-white/15 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[calc(100vh-2rem)]">
          {/* Panel Header */}
          <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
            <div>
              <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-emerald-400 to-teal-300 tracking-tight">
                Molecular Studio
              </h1>
              {!panelCollapsed && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Interactive 3D Molecular Builder
                </p>
              )}
            </div>
            <button
              onClick={() => setPanelCollapsed((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-xs text-slate-300 transition-colors cursor-pointer"
              title={panelCollapsed ? 'Expand panel' : 'Collapse panel'}
            >
              {panelCollapsed ? 'Expand' : 'Hide'}
            </button>
          </div>

          {!panelCollapsed && (
            <div className="p-5 overflow-y-auto flex flex-col gap-5">
              {/* Current Formula & Molecular Properties */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                      {moleculeData.name}
                    </p>
                    <p className="text-2xl font-mono font-bold text-emerald-400 tracking-wide mt-0.5">
                      {canonicalFormula ? formatFormulaSubscript(canonicalFormula) : 'Empty'}
                    </p>
                  </div>
                  <button
                    onClick={clearMolecule}
                    disabled={selectedElements.length === 0}
                    className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-30 text-rose-200 text-xs font-semibold rounded-lg transition-all border border-rose-500/30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Clear
                  </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                  <div className="bg-black/25 rounded-lg py-1.5 px-2">
                    <div className="text-[10px] text-slate-400">Molar Mass</div>
                    <div className="text-xs font-mono font-bold text-slate-100">
                      {molarMass.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">g/mol</span>
                    </div>
                  </div>
                  <div className="bg-black/25 rounded-lg py-1.5 px-2">
                    <div className="text-[10px] text-slate-400">Atoms</div>
                    <div className="text-xs font-mono font-bold text-slate-100">
                      {moleculeData.atoms.length}
                    </div>
                  </div>
                  <div className="bg-black/25 rounded-lg py-1.5 px-2">
                    <div className="text-[10px] text-slate-400">Bonds</div>
                    <div className="text-xs font-mono font-bold text-slate-100">
                      {bondCount}
                    </div>
                  </div>
                </div>

                {moleculeData.geometry && (
                  <div className="text-[11px] text-slate-300 flex items-center justify-between">
                    <span className="text-slate-400">Geometry:</span>
                    <span className="font-medium text-sky-300">{moleculeData.geometry}</span>
                  </div>
                )}

                {/* Active Element Chips with +/- controls */}
                {selectedElements.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedElements.map((el) => {
                      const props = getElementProps(el.symbol);
                      return (
                        <div
                          key={el.symbol}
                          className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg bg-slate-900/80 border border-white/15 text-xs"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/30"
                            style={{ backgroundColor: props.color }}
                          />
                          <span className="font-bold">{el.symbol}</span>
                          <span className="text-slate-400 font-mono">×{el.count}</span>
                          <button
                            onClick={() => handleAdjustCount(el.symbol, -1)}
                            className="w-4 h-4 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-[11px] cursor-pointer"
                            title="Decrease"
                          >
                            −
                          </button>
                          <button
                            onClick={() => handleAdjustCount(el.symbol, 1)}
                            className="w-4 h-4 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-[11px] cursor-pointer"
                            title="Increase"
                          >
                            +
                          </button>
                          <button
                            onClick={() => handleRemoveElement(el.symbol)}
                            className="w-4 h-4 rounded hover:bg-rose-500/40 text-slate-400 hover:text-rose-200 flex items-center justify-center text-[11px] cursor-pointer"
                            title="Remove"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Add Elements + Multiplier */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Quick Add
                  </p>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-slate-400 mr-1">Qty:</span>
                    {[1, 2, 3, 4, 6].map((num) => (
                      <button
                        key={num}
                        onClick={() => setSelectedNumber(num)}
                        className={`w-6 h-6 rounded-md text-xs font-bold transition-all cursor-pointer border ${
                          selectedNumber === num
                            ? 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/15'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {QUICK_ELEMENTS.map((sym) => {
                    const props = getElementProps(sym);
                    return (
                      <button
                        key={sym}
                        onClick={() => handleElementSelect(sym)}
                        className="flex flex-col items-center justify-center py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 transition-all cursor-pointer"
                        title={`Add ${selectedNumber} ${props.name}`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full mb-1 border border-white/30"
                          style={{ backgroundColor: props.color }}
                        />
                        <span className="text-xs font-bold">{sym}</span>
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setShowPeriodicTable(true)}
                    className="flex flex-col items-center justify-center py-2 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 transition-all cursor-pointer text-[10px] font-bold"
                    title="Open full Periodic Table (118 elements)"
                  >
                    <span>All</span>
                    <span>118</span>
                  </button>
                </div>
              </div>

              {/* Preset Molecules Library */}
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Preset Molecules
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_MOLECULES.map((preset) => {
                    const isActive = moleculeData.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border cursor-pointer flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <span>{preset.name}</span>
                        <span className="font-mono text-[10px] opacity-70">
                          {formatFormulaSubscript(preset.formula)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Top-Right Molecule Description & Controls Hint */}
      <div className="hidden md:flex flex-col items-end gap-2 absolute top-4 right-4 z-10 max-w-xs pointer-events-none">
        {moleculeData.description && (
          <div className="px-4 py-2.5 rounded-xl bg-slate-950/60 backdrop-blur-md border border-white/10 text-right">
            <p className="text-xs text-slate-200 leading-relaxed">
              {moleculeData.description}
            </p>
          </div>
        )}
        <div className="px-3 py-1.5 rounded-full bg-slate-950/50 backdrop-blur-md border border-white/10 text-[11px] text-slate-400">
          Drag to rotate · Scroll to zoom · Hover atom to inspect
        </div>
      </div>

      {/* Bottom Floating 3D View Controls */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-2xl bg-slate-950/70 backdrop-blur-xl border border-white/15 shadow-2xl">
        <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/10">
          {(
            [
              { id: 'ball-and-stick', label: 'Ball & Stick' },
              { id: 'space-filling', label: 'Space-Filling' },
              { id: 'stick', label: 'Stick' },
            ] as { id: ViewMode; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === mode.id
                  ? 'bg-emerald-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-white/15 hidden sm:block" />

        <button
          onClick={() => setAutoRotate((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            autoRotate
              ? 'bg-sky-500/25 border-sky-400/50 text-sky-200'
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15'
          }`}
        >
          {autoRotate ? 'Auto-Rotate: On' : 'Auto-Rotate: Off'}
        </button>

        <button
          onClick={() => setShowLabels((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            showLabels
              ? 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200'
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15'
          }`}
        >
          {showLabels ? 'Labels: On' : 'Labels: Off'}
        </button>

        <button
          onClick={() => setResetKey((k) => k + 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 transition-all cursor-pointer"
        >
          Reset View
        </button>
      </div>

      {/* Full Periodic Table Modal */}
      {showPeriodicTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowPeriodicTable(false)}
        >
          <div
            className="w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-950/95 border border-white/20 shadow-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <PeriodicTable
              onSelectElement={(sym) => {
                handleElementSelect(sym);
              }}
              onClose={() => setShowPeriodicTable(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
}
