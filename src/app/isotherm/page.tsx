'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Beaker, PlayCircle, RotateCcw, Download } from 'lucide-react';
import DataTable from '@/components/DataTable';
import ModelSelector from '@/components/ModelSelector';
import ResultCard from '@/components/ResultCard';
import StepPanel from '@/components/StepPanel';
import Chart from '@/components/Chart';
import { isothermModels, isothermModelMap } from '@/models/isotherm';
import { useModelCalc } from '@/hooks/useModelCalc';

interface IsothermIntermediateRow {
  C0: number;
  qe: number;
  Ce: number;
  xVal: number | null;
  yVal: number | null;
}

export default function IsothermPage() {
  const [selectedModelId, setSelectedModelId] = useState(isothermModels[0].id);
  const [data, setData] = useState<Record<string, number>[]>([]);
  const [temperature, setTemperature] = useState<number>(298);
  const { result, error, isCalculating, calculate, clear } = useModelCalc();

  const selectedModel = isothermModelMap[selectedModelId];

  const handleCalculate = useCallback(() => {
    if (!selectedModel || data.length < 2) return;
    calculate(selectedModel, data, { temperature });
  }, [selectedModel, data, temperature, calculate]);

  const handleReset = useCallback(() => {
    setData([]);
    clear();
  }, [clear]);

  // Compute intermediate values dynamically based on selected model
  const intermediates = useMemo((): IsothermIntermediateRow[] => {
    if (!result) return [];
    return data
      .filter((row) => row.C0 !== undefined && row.qe !== undefined)
      .map((row) => {
        const C0 = row.C0;
        const qe = row.qe;
        const Ce = C0 - qe;

        let xVal: number | null = null;
        let yVal: number | null = null;

        if (selectedModelId === 'langmuir') {
          xVal = Ce;
          yVal = qe !== 0 ? Ce / qe : null;
        } else if (selectedModelId === 'freundlich') {
          xVal = Ce > 0 ? Math.log10(Ce) : null;
          yVal = qe > 0 ? Math.log10(qe) : null;
        } else if (selectedModelId === 'temkin') {
          xVal = Ce > 0 ? Math.log(Ce) : null;
          yVal = qe;
        } else if (selectedModelId === 'dubinin') {
          const R = 8.314;
          const epsilon = Ce > 0 ? R * temperature * Math.log(1 + 1 / Ce) : 0;
          xVal = Ce > 0 ? epsilon * epsilon : null;
          yVal = qe > 0 ? Math.log(qe) : null;
        }

        return { C0, qe, Ce, xVal, yVal };
      });
  }, [selectedModelId, data, result, temperature]);

  // Table headers for intermediates
  let xLabel = '';
  let yLabel = '';
  if (selectedModelId === 'langmuir') {
    xLabel = 'Ce';
    yLabel = 'Ce / qe';
  } else if (selectedModelId === 'freundlich') {
    xLabel = 'log(Ce)';
    yLabel = 'log(qe)';
  } else if (selectedModelId === 'temkin') {
    xLabel = 'ln(Ce)';
    yLabel = 'Qe';
  } else if (selectedModelId === 'dubinin') {
    xLabel = 'ε²';
    yLabel = 'ln(qe)';
  }

  const handleDownloadCSV = useCallback(() => {
    if (intermediates.length === 0) return;
    
    const headers = ['C0', 'qe', 'Ce'];
    if (selectedModelId !== 'langmuir') headers.push(xLabel);
    headers.push(yLabel);
    
    const rows = intermediates.map(row => {
      const r = [row.C0, row.qe, row.Ce.toFixed(4)];
      if (selectedModelId !== 'langmuir') r.push(row.xVal !== null ? row.xVal.toFixed(4) : 'Invalid');
      r.push(row.yVal !== null ? row.yVal.toFixed(4) : 'Invalid');
      return r.join(',');
    });
    
    const BOM = "\uFEFF";
    const csvData = [headers.join(','), ...rows].join('\n');
    const encodedUri = "data:text/csv;charset=utf-8," + encodeURIComponent(BOM + csvData);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedModel?.name || 'isotherm'}_calculations.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [intermediates, selectedModelId, xLabel, yLabel, selectedModel]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 shadow-lg flex-shrink-0">
          <Beaker className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-text-primary truncate">Isotherm Analysis</h1>
          <p className="text-sm text-text-tertiary truncate">
            Langmuir, Freundlich &amp; Temkin isotherm models
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel — Input */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Model Selection */}
          <div className="glass-card p-5 overflow-hidden">
            <ModelSelector
              models={isothermModels}
              selectedId={selectedModelId}
              onSelect={(id) => {
                setSelectedModelId(id);
                clear();
              }}
            />

            {/* Temperature input for Temkin and Dubinin */}
            {(selectedModelId === 'temkin' || selectedModelId === 'dubinin') && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  Temperature (K)
                </label>
                <input
                  type="number"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value) || 298)}
                  className="w-40 bg-input-bg border border-input-border rounded-lg px-3 py-2
                             text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
            )}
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

          {/* Action Buttons */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleCalculate}
              disabled={data.length < 2 || isCalculating}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                         bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold
                         hover:from-blue-500 hover:to-cyan-500 transition-all shadow-lg shadow-blue-500/20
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

          {/* Error */}
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-sm break-words">
              {error}
            </div>
          )}

          {/* Chart */}
          {result && (
            <Chart
              data={result.linearizedData}
              slope={result.regression.slope}
              intercept={result.regression.intercept}
              rSquared={result.regression.rSquared}
              xLabel={result.model.xLabel}
              yLabel={result.model.yLabel}
              title={`${result.model.name} Isotherm — Linearized Plot`}
            />
          )}

          {/* Intermediate Calculations Table */}
          {intermediates.length > 0 && (
            <div className="glass-card p-5 overflow-hidden mt-6">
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
                <table className="w-full text-xs min-w-[500px]">
                  <thead>
                    <tr className="bg-surface-elevated">
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        C₀
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        qₑ
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        Cₑ
                      </th>
                      {/* Only show xLabel if it's not just "Ce" since we already have Ce */}
                      {selectedModelId !== 'langmuir' && (
                        <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                          {xLabel}
                        </th>
                      )}
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">
                        {yLabel}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {intermediates.map((row, idx) => (
                      <tr key={idx} className="bg-background hover:bg-surface-elevated/50 transition-colors">
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.C0}
                        </td>
                        <td className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap">
                          {row.qe}
                        </td>
                        <td className="px-3 py-2 text-text-primary font-mono font-semibold whitespace-nowrap">
                          {row.Ce.toFixed(4)}
                        </td>
                        {selectedModelId !== 'langmuir' && (
                          <td className="px-3 py-2 font-mono whitespace-nowrap">
                            {row.xVal !== null ? (
                              <span className="text-accent">{row.xVal.toFixed(4)}</span>
                            ) : (
                              <span className="text-red-500 dark:text-red-400 text-[10px]">Invalid</span>
                            )}
                          </td>
                        )}
                        <td className="px-3 py-2 font-mono whitespace-nowrap">
                          {row.yVal !== null ? (
                            <span className="text-accent font-semibold">{row.yVal.toFixed(4)}</span>
                          ) : (
                            <span className="text-red-500 dark:text-red-400 text-[10px]">Invalid</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel — Results & Steps */}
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
              <Beaker className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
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
