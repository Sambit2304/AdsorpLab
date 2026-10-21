/**
 * Freundlich Isotherm Model
 * Reference Guide: log(qe) = log(KF) + (1/n)log(Ce)
 *
 * CRITICAL: Uses log₁₀ (base-10), NOT natural log.
 * Input: C0, qe → auto-computes Ce = C0 − qe
 * x = log(Ce), y = log(qe)
 * n = 1/slope, KF = 10^(intercept)
 */

import { ModelDefinition } from '@/models/types';

export const freundlich: ModelDefinition = {
  id: 'freundlich',
  name: 'Freundlich',
  category: 'isotherm',
  description:
    'Empirical model for multilayer adsorption on heterogeneous surfaces with non-uniform energy distribution.',
  equationLatex: 'log(qe) = log(KF) + (1/n)·log(Ce)',
  xLabel: 'log Ce',
  yLabel: 'log qe',
  inputColumns: [
    { key: 'C0', label: 'C0', unit: 'mg/L' },
    { key: 'qe', label: 'qe', unit: 'mg/g' },
  ],
  linearize(data) {
    return data.map((row) => {
      const C0 = row.C0;
      const qe = row.qe;
      if (C0 === undefined || qe === undefined) return null;
      const Ce = C0 - qe;
      if (Ce <= 0 || qe <= 0) return null;
      // CRITICAL: Math.log10() — base-10
      return { x: Math.log10(Ce), y: Math.log10(qe) };
    });
  },
  computeParams(reg) {
    const n = reg.slope === 0 ? 0 : 1 / reg.slope;
    const KF = Math.pow(10, reg.intercept); // 10^intercept
    return [
      { name: 'Freundlich constant', symbol: 'KF', unit: '(mg/g)(L/mg)^(1/n)', value: KF },
      { name: 'Adsorption intensity', symbol: 'n', unit: '', value: n },
      { name: '1/n', symbol: '1/n', unit: '', value: reg.slope },
      { name: 'Slope (1/n)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept (log KF)', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Ce = C0 − qe for each data point',
    'Compute log(Ce) and log(qe) for each data point (base-10 log)',
    'Plot log(Ce) (x-axis) vs log(qe) (y-axis)',
    'Perform linear regression to obtain slope and intercept',
    'Slope = 1/n → n = 1/slope',
    'Intercept = log(KF) → KF = 10^intercept',
    'n > 1 indicates favorable adsorption',
  ],
};
