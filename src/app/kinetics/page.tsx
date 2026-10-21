'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Activity, PlayCircle, RotateCcw, Download } from 'lucide-react';
import DataTable from '@/components/DataTable';
import ModelSelector from '@/components/ModelSelector';
import ResultCard from '@/components/ResultCard';
import StepPanel from '@/components/StepPanel';
import Chart from '@/components/Chart';
import { kineticsModels, kineticsModelMap } from '@/models/kinetics';
import { useModelCalc } from '@/hooks/useModelCalc';

interface IntermediateRow {
  time: number;
  conc: number;
  finalConc: number;
  removal: number;
  removalPct: number;
  qt: number;
  // Model-specific derived column
  derived: number | null;
  derivedLabel: string;
}

export default function KineticsPage() {
  const [selectedModelId, setSelectedModelId] = useState(kineticsModels[0].id);
  const [data, setData] = useState<Record<string, number>[]>([]);
  const { result, error, isCalculating, calculate, clear } = useModelCalc();

  const selectedModel = kineticsModelMap[selectedModelId];

  const handleCalculate = useCallback(() => {
    if (!selectedModel || data.length < 2) return;
    calculate(selectedModel, data);
  }, [selectedModel, data, calculate]);

  const handleReset = useCallback(() => {
    setData([]);
    clear();
  }, [clear]);

  // Check if OD-based model (PFO or PSO or Elovich or Weber-Morris)
  const isOdModel = selectedModelId === 'pfo' || selectedModelId === 'pso' || selectedModelId === 'elovich' || selectedModelId === 'weberMorris';

  // Compute intermediate values for OD-based models (PFO / PSO)
  const intermediates = useMemo((): IntermediateRow[] => {
    if (!isOdModel || !result) return [];
    return data
      .filter((row) => row.C0 !== undefined && row.OD !== undefined && row.t !== undefined)
      .map((row) => {
        const C0 = row.C0;
        const OD = row.OD;
        const qe = row.qe;
        const t = row.t;

        const conc = (OD - 0.0338) / 0.0935;
        const dilutionFactor = 1;
        const finalConc = conc * dilutionFactor;
        const removal = C0 - finalConc;
        const removalPct = C0 !== 0 ? (removal / C0) * 100 : 0;
        const qt = (removal * 0.1) / 0.1;

        let derived: number | null = null;
        let derivedLabel = '';

        if (selectedModelId === 'pfo') {
          derivedLabel = 'log(qe − qt)';
          const diff = qe !== undefined ? qe - qt : null;
          derived = diff !== null && diff > 0 ? Math.log10(diff) : null;
        } else if (selectedModelId === 'pso') {
          derivedLabel = 't/qt';
          derived = qt !== 0 ? t / qt : null;
        } else if (selectedModelId === 'elovich') {
          derivedLabel = 'ln(t)';
          derived = t > 0 ? Math.log(t) : null;
        } else if (selectedModelId === 'weberMorris') {
          derivedLabel = 't^0.5';
          derived = t > 0 ? Math.sqrt(t) : null;
        }

        return { time: t, conc, finalConc, removal, removalPct, qt, derived, derivedLabel };
      });
  }, [selectedModelId, isOdModel, data, result]);

  const handleDownloadCSV = useCallback(() => {
    if (intermediates.length === 0) return;
    
    const headers = ['Time (min)', 'Conc.', 'Final conc.', 'Removal', 'Removal %', 'qt', intermediates[0]?.derivedLabel || 'Derived'];
    
    const rows = intermediates.map(row => {
      return [
        row.time,
        row.conc.toFixed(4),
        row.finalConc.toFixed(4),
        row.removal.toFixed(4),
        row.removalPct.toFixed(2) + '%',
        row.qt.toFixed(4),
        row.derived !== null ? row.derived.toFixed(4) : 'Invalid'
      ].join(',');
    });
    
    const BOM = "\uFEFF";
    const csvData = [headers.join(','), ...rows].join('\n');
    const encodedUri = "data:text/csv;charset=utf-8," + encodeURIComponent(BOM + csvData);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedModel?.name || 'kinetics'}_calculations.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [intermediates, selectedModel]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg flex-shrink-0">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-text-primary truncate">Kinetics Analysis</h1>
          <p className="text-sm text-text-tertiary truncate">
            Pseudo-First-Order, Pseudo-Second-Order &amp; Elovich models
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Model Selection */}
          <div className="glass-card p-5 overflow-hidden">
            <ModelSelector
              models={kineticsModels}
              selectedId={selectedModelId}
              onSelect={(id) => {
                setSelectedModelId(id);
                clear();
              }}
            />
            <div className="mt-3 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-xs text-blue-600 dark:text-blue-400 break-words">
                <strong>Note:</strong>{' '}
                {isOdModel
                  ? 'Enter Initial conc, Temperature, Time, OD, and qe. The app auto-calculates concentration and removal from OD.'
                  : 'Enter raw data (t, C0, Ct, V, m). The app auto-calculates qt = (C0−Ct)×V/m for each time point.'}
              </p>
            </div>
          </div>

          {/* Data Table */}
          <div className="glass-card p-5 overflow-hidden">
            <h2 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">
              Input Data
            </h2>
            <DataTable
              columns={selectedModel?.inputColumns ?? []}
              data={data}
              onDataChange={setData}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleCalculate}
              disabled={data.length < 2 || isCalculating}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                         bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold
                         hover:from-purple-500 hover:to-pink-500 transition-all shadow-lg shadow-purple-500/20
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
                         transform hover:-translate-y-0.5 disabled:hover:translate-y-0"
            >
              <PlayCircle className="w-5 h-5" />
              {isCalculating ? 'Calculating...' : 'Calculate'}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl
                         bg-surface-elevated border border-border text-text-secondary font-medium
                         hover:bg-surface hover:text-text-primary hover:border-accent/30 transition-all"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-sm break-words">
              {error}
            </div>
          )}

          {result && (
            <Chart
              data={result.linearizedData}
              slope={result.regression.slope}
              intercept={result.regression.intercept}
              rSquared={result.regression.rSquared}
              xLabel={result.model.xLabel}
              yLabel={result.model.yLabel}
              title={`${result.model.name} — Linearized Plot`}
            />
          )}

          {/* Intermediate Calculations Table (PFO / PSO) */}
          {isOdModel && intermediates.length > 0 && (
            <div className="glass-card p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                  Intermediate Calculations (per row)
                </h3>
                <button
                  onClick={handleDownloadCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
                             bg-surface-elevated border border-border text-text-secondary
                             hover:text-text-primary hover:border-accent/30 transition-colors flex-shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-xs min-w-[750px]">
                  <thead>
                    <tr className="bg-surface-elevated">
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Time (min)
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Conc.
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Final conc.
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Removal
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Removal %
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        qt
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        {intermediates[0]?.derivedLabel || '—'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {intermediates.map((row, idx) => (
                      <tr key={idx} className="bg-background hover:bg-surface-elevated/50 transition-colors">
                        <td className="px-3 py-2 text-text-primary font-mono whitespace-nowrap">
                          {row.time}
                        </td>
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.conc.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.finalConc.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.removal.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.removalPct.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2 text-text-primary font-mono font-semibold whitespace-nowrap">
                          {row.qt.toFixed(4)}
                        </td>
                        <td className="px-3 py-2 font-mono whitespace-nowrap">
                          {row.derived !== null ? (
                            <span className="text-accent font-semibold">{row.derived.toFixed(4)}</span>
                          ) : (
                            <span className="text-red-500 dark:text-red-400 text-[10px]">
                              {selectedModelId === 'pfo' ? 'qe ≤ qt' : selectedModelId === 'pso' ? 'qt = 0' : 't ≤ 0'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[10px] text-text-tertiary">
                Conc. = (OD − 0.0338) / 0.0935 &nbsp;|&nbsp; Final conc. = Conc. × 1 &nbsp;|&nbsp; Removal = C₀ − Final conc. &nbsp;|&nbsp; qt = (Removal × 0.1) / 0.1
              </p>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-6 min-w-0">
          {result ? (
            <>
              <ResultCard
                title={`${result.model.name} Results`}
                params={result.params}
                equation={result.model.equationLatex}
              />
              <StepPanel
                title="Calculation Steps"
                steps={result.model.steps}
              />
            </>
          ) : (
            <div className="glass-card p-6 text-center overflow-hidden">
              <Activity className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
              <p className="text-sm text-text-tertiary">
                Enter your data and click Calculate to see results here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
