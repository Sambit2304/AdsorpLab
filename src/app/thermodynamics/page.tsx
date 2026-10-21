'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Thermometer, PlayCircle, RotateCcw, AlertTriangle, Download } from 'lucide-react';
import DataTable from '@/components/DataTable';
import ResultCard from '@/components/ResultCard';
import StepPanel from '@/components/StepPanel';
import Chart from '@/components/Chart';
import { vantHoff } from '@/models/thermo/vantHoff';
import { useModelCalc } from '@/hooks/useModelCalc';

interface Table1Row {
  C0: number;
  TempC: number;
  t: number;
  OD: number;
  conc: number;
  realConc: number; // Ce
  removal: number; // Ca
  removalPct: number;
}

interface Table3Row {
  tempK: number;
  invT: number;
  lnKc: number | null;
  dG_J: number | null;
}

export default function ThermodynamicsPage() {
  const [data, setData] = useState<Record<string, number>[]>([]);
  const { result, error, isCalculating, calculate, clear } = useModelCalc();

  const handleCalculate = useCallback(() => {
    if (data.length < 2) return;
    calculate(vantHoff, data);
  }, [data, calculate]);

  const handleReset = useCallback(() => {
    setData([]);
    clear();
  }, [clear]);

  // Separate ΔG values from main params for a dedicated display if needed
  const mainParams = result?.params.filter((p) => !p.symbol.startsWith('ΔG(')) ?? [];

  // --- Compute Intermediate Tables ---

  // Table 1: Global Input Data with computations
  const table1Data = useMemo((): Table1Row[] => {
    return data
      .filter((r) => r.C0 !== undefined && r.Temperature !== undefined && r.t !== undefined && r.OD !== undefined)
      .map((r) => {
        const C0 = r.C0;
        const TempC = r.Temperature;
        const t = r.t;
        const OD = r.OD;

        const conc = (OD - 0.0338) / 0.0935;
        const realConc = conc * 1; // Ce
        const removal = C0 - realConc; // Ca
        const removalPct = C0 > 0 ? (removal / C0) * 100 : 0;

        return { C0, TempC, t, OD, conc, realConc, removal, removalPct };
      });
  }, [data]);

  // Group data by Temperature for Table 2 & Table 3
  const groupsByTemp = useMemo(() => {
    const groups: Record<number, Table1Row[]> = {};
    table1Data.forEach((row) => {
      if (!groups[row.TempC]) groups[row.TempC] = [];
      groups[row.TempC].push(row);
    });
    
    // Sort each group by time
    Object.values(groups).forEach(group => group.sort((a, b) => a.t - b.t));
    
    return groups;
  }, [table1Data]);

  // Table 3: Max time points for each temperature group
  const table3Data = useMemo((): Table3Row[] => {
    const t3: Table3Row[] = [];
    
    // Sort temperatures ascending
    const temps = Object.keys(groupsByTemp).map(Number).sort((a, b) => a - b);
    
    for (const tempC of temps) {
      const rows = groupsByTemp[tempC];
      if (rows.length === 0) continue;
      
      const maxTimeRow = rows[rows.length - 1]; // Already sorted by time
      const Ce = maxTimeRow.realConc;
      const Ca = maxTimeRow.removal;
      
      let lnKc: number | null = null;
      let dG_J: number | null = null;
      const tempK = tempC + 273.15;
      const invT = 1 / tempK;

      if (Ce > 0 && Ca > 0) {
        const Kc = Ca / Ce;
        lnKc = Math.log(Kc);
        dG_J = -8.314 * tempK * lnKc;
      }
      
      t3.push({ tempK, invT, lnKc, dG_J });
    }
    return t3;
  }, [groupsByTemp]);

  const handleDownloadTable1 = useCallback(() => {
    if (table1Data.length === 0) return;
    const headers = ['Initial conc', 'Temp (°C)', 'Time (min)', 'OD', 'Conc.', 'Real conc.', 'Removal', 'Removal%'];
    const rows = table1Data.map(r => [
      r.C0, r.TempC, r.t, r.OD,
      r.conc.toFixed(4), r.realConc.toFixed(4), r.removal.toFixed(4), r.removalPct.toFixed(2) + '%'
    ].join(','));
    
    const BOM = "\uFEFF";
    const csvData = [headers.join(','), ...rows].join('\n');
    const link = document.createElement("a");
    link.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(BOM + csvData));
    link.setAttribute("download", `thermodynamics_table1.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [table1Data]);

  const handleDownloadTable2 = useCallback(() => {
    if (Object.keys(groupsByTemp).length === 0) return;
    const headers = ['Temp (°C)', 'Time (min)', 'Ca (Removal)', 'Ce (Real conc)', 'Kc (Ca/Ce)', 'ln(Kc)'];
    const rows: string[] = [];
    Object.entries(groupsByTemp).forEach(([tempStr, groupRows]) => {
      const tempC = parseFloat(tempStr);
      groupRows.forEach(row => {
        let Kc = 0;
        let lnKc: number | null = null;
        if (row.realConc > 0 && row.removal > 0) {
          Kc = row.removal / row.realConc;
          lnKc = Math.log(Kc);
        }
        rows.push([
          tempC, row.t, row.removal.toFixed(4), row.realConc.toFixed(4),
          Kc > 0 ? Kc.toFixed(4) : '', lnKc !== null ? lnKc.toFixed(4) : ''
        ].join(','));
      });
    });
    
    const BOM = "\uFEFF";
    const csvData = [headers.join(','), ...rows].join('\n');
    const link = document.createElement("a");
    link.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(BOM + csvData));
    link.setAttribute("download", `thermodynamics_table2.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [groupsByTemp]);

  const handleDownloadTable3 = useCallback(() => {
    if (table3Data.length === 0) return;
    const headers = ['Temp(T) (K)', '1/Temp(T)', 'ln(Kc)', 'ΔG (J/mol)'];
    const rows = table3Data.map(r => [
      r.tempK.toFixed(2), r.invT.toFixed(6),
      r.lnKc !== null ? r.lnKc.toFixed(4) : '',
      r.dG_J !== null ? r.dG_J.toFixed(4) : ''
    ].join(','));
    
    const BOM = "\uFEFF";
    const csvData = [headers.join(','), ...rows].join('\n');
    const link = document.createElement("a");
    link.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(BOM + csvData));
    link.setAttribute("download", `thermodynamics_table3.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [table3Data]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-600 to-emerald-600 shadow-lg flex-shrink-0">
          <Thermometer className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-text-primary truncate">Thermodynamics Analysis</h1>
          <p className="text-sm text-text-tertiary truncate">
            Van&apos;t Hoff equation — ΔG, ΔH, ΔS determination
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Info */}
          <div className="glass-card p-5 overflow-hidden">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-text-primary mb-1">How It Works</h3>
                <p className="text-xs text-text-secondary leading-relaxed break-words">
                  Enter your time-series OD data along with Temperature (°C). The app groups the data by temperature.
                  For each temperature, the data point at the maximum time is considered to be at equilibrium. 
                  <strong className="text-accent"> Kc = Ca/Ce</strong> is calculated for these equilibrium points to plot ln(Kc) vs 1/T.<br/>
                  <strong className="text-amber-600 dark:text-amber-300">ΔH = Slope × R</strong>,{' '}
                  <strong className="text-amber-600 dark:text-amber-300">ΔS = Intercept × R</strong>,{' '}
                  and <strong className="text-amber-600 dark:text-amber-300">ΔG = −R × T × ln(Kc)</strong> (all in J/mol).
                </p>
              </div>
            </div>
          </div>

          {/* INPUT DATA TABLE */}
          <div className="glass-card p-5 overflow-hidden">
            <h2 className="text-sm font-semibold text-text-secondary mb-1 uppercase tracking-wider">
              Raw Input Data
            </h2>
            <p className="text-xs text-text-tertiary mb-3 leading-relaxed break-words">
              Enter your raw experimental data here.
            </p>
            <DataTable
              columns={vantHoff.inputColumns}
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
                         bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-semibold
                         hover:from-cyan-500 hover:to-emerald-500 transition-all shadow-lg shadow-cyan-500/20
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
                         transform hover:-translate-y-0.5 disabled:hover:translate-y-0"
            >
              <PlayCircle className="w-5 h-5" />
              {isCalculating ? 'Calculate Tables' : 'Calculate Tables'}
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

          {/* TABLE 1: Computed Input Data */}
          {table1Data.length > 0 && (
            <div className="glass-card p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                  Table 1: Computed Attributes
                </h3>
                <button
                  onClick={handleDownloadTable1}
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
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Initial conc</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Temp (°C)</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Time (min)</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">OD</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Conc.</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Real conc.</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Removal</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Removal%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {table1Data.map((row, idx) => (
                      <tr key={idx} className="bg-background hover:bg-surface-elevated/50 transition-colors">
                        <td className="px-3 py-2 text-text-secondary font-mono">{row.C0}</td>
                        <td className="px-3 py-2 text-text-secondary font-mono">{row.TempC}</td>
                        <td className="px-3 py-2 text-text-secondary font-mono">{row.t}</td>
                        <td className="px-3 py-2 text-text-secondary font-mono">{row.OD}</td>
                        <td className="px-3 py-2 text-text-primary font-mono">{row.conc.toFixed(4)}</td>
                        <td className="px-3 py-2 text-text-primary font-mono">{row.realConc.toFixed(4)}</td>
                        <td className="px-3 py-2 text-text-primary font-mono">{row.removal.toFixed(4)}</td>
                        <td className="px-3 py-2 text-text-primary font-mono">{row.removalPct.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TABLE 2: Grouped by Temperature */}
          {Object.entries(groupsByTemp).length > 0 && (
            <div className="glass-card p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                  Table 2: Temperature Groupings
                </h3>
                <button
                  onClick={handleDownloadTable2}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
                             bg-surface-elevated border border-border text-text-secondary
                             hover:text-text-primary hover:border-accent/30 transition-colors flex-shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
              <div className="space-y-6">
                {Object.entries(groupsByTemp).map(([tempStr, rows]) => {
                  const tempC = parseFloat(tempStr);
                  const tempK = tempC + 273.15;
                  
                  return (
                    <div key={tempStr} className="border border-border-subtle rounded-xl overflow-hidden">
                      <div className="bg-surface-elevated px-4 py-2 border-b border-border-subtle font-medium text-sm text-text-primary">
                        Temperature: {tempC}°C ({tempK.toFixed(2)} K)
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs min-w-[500px]">
                          <thead>
                            <tr className="bg-surface/50">
                              <th className="px-3 py-2 text-left font-semibold text-text-tertiary">Time (min)</th>
                              <th className="px-3 py-2 text-left font-semibold text-text-tertiary">Ca (Removal)</th>
                              <th className="px-3 py-2 text-left font-semibold text-text-tertiary">Ce (Real conc)</th>
                              <th className="px-3 py-2 text-left font-semibold text-text-tertiary">Kc (Ca/Ce)</th>
                              <th className="px-3 py-2 text-left font-semibold text-text-tertiary">ln(Kc)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-subtle">
                            {rows.map((row, idx) => {
                              let Kc = 0;
                              let lnKc: number | null = null;
                              if (row.realConc > 0 && row.removal > 0) {
                                Kc = row.removal / row.realConc;
                                lnKc = Math.log(Kc);
                              }
                              return (
                                <tr key={idx} className="bg-background">
                                  <td className="px-3 py-2 font-mono text-text-secondary">{row.t}</td>
                                  <td className="px-3 py-2 font-mono text-text-primary">{row.removal.toFixed(4)}</td>
                                  <td className="px-3 py-2 font-mono text-text-primary">{row.realConc.toFixed(4)}</td>
                                  <td className="px-3 py-2 font-mono text-text-primary">{Kc > 0 ? Kc.toFixed(4) : '—'}</td>
                                  <td className="px-3 py-2 font-mono font-semibold text-accent">{lnKc !== null ? lnKc.toFixed(4) : '—'}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TABLE 3: Equilibrium Points (Last value of lnKc) */}
          {table3Data.length > 0 && (
            <div className="glass-card p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                    Table 3: Equilibrium Summary
                  </h3>
                  <p className="text-xs text-text-tertiary mt-1">
                    Using the last time point of each temperature group for linear regression.
                  </p>
                </div>
                <button
                  onClick={handleDownloadTable3}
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
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">Temp(T) (K)</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">1/Temp(T)</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">ln(Kc)</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-text-tertiary uppercase whitespace-nowrap">ΔG (J/mol)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {table3Data.map((row, idx) => (
                      <tr key={idx} className="bg-background hover:bg-surface-elevated/50 transition-colors">
                        <td className="px-3 py-2 text-text-secondary font-mono">{row.tempK.toFixed(2)}</td>
                        <td className="px-3 py-2 text-accent font-mono font-semibold">{row.invT.toFixed(6)}</td>
                        <td className="px-3 py-2 text-accent font-mono font-semibold">{row.lnKc !== null ? row.lnKc.toFixed(4) : '—'}</td>
                        <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                          {row.dG_J !== null ? row.dG_J.toFixed(4) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Chart generated from Table 3 (handled by useModelCalc) */}
          {result && (
            <Chart
              data={result.linearizedData}
              slope={result.regression.slope}
              intercept={result.regression.intercept}
              rSquared={result.regression.rSquared}
              xLabel={result.model.xLabel}
              yLabel={result.model.yLabel}
              title="Van't Hoff Plot — 1/T vs ln(Kc)"
            />
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-6 min-w-0">
          {result ? (
            <>
              <ResultCard
                title="Van't Hoff Results"
                params={mainParams}
                equation={vantHoff.equationLatex}
              />

              {/* Interpretation */}
              <div className="glass-card p-5 overflow-hidden">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Interpretation</h3>
                <div className="space-y-2 text-xs text-text-secondary">
                  {(() => {
                    const dH = mainParams.find((p) => p.symbol === 'ΔH');
                    const dS = mainParams.find((p) => p.symbol === 'ΔS');
                    return (
                      <>
                        {dH && (
                          <p className="break-words">
                            <span className="text-text-primary font-medium">ΔH = {dH.value.toFixed(2)} J/mol</span>
                            {' → '}
                            {dH.value < 0 ? (
                              <span className="text-cyan-600 dark:text-cyan-400 font-medium">Exothermic process</span>
                            ) : (
                              <span className="text-orange-600 dark:text-orange-400 font-medium">Endothermic process</span>
                            )}
                          </p>
                        )}
                        {dS && (
                          <p className="break-words">
                            <span className="text-text-primary font-medium">ΔS = {dS.value.toFixed(4)} J mol⁻¹ K⁻¹</span>
                            {' → '}
                            {dS.value > 0 ? (
                              <span className="text-cyan-600 dark:text-cyan-400 font-medium">Increased randomness at solid-liquid interface</span>
                            ) : (
                              <span className="text-orange-600 dark:text-orange-400 font-medium">Decreased randomness at solid-liquid interface</span>
                            )}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              <StepPanel
                title="Calculation Steps"
                steps={vantHoff.steps}
              />
            </>
          ) : (
            <div className="glass-card p-6 text-center">
              <Thermometer className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
              <p className="text-sm text-text-tertiary">
                Enter your data and click Calculate Tables to see results here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
