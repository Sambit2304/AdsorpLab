/**
 * Dubinin–Radushkevich (D–R) Isotherm Model
 * Reference Guide: ln(qe) = ln(qm) - βε²
 *
 * Input: C0, qe → auto-computes Ce = C0 − qe
 * Polanyi Potential (ε) = RT ln(1 + 1/Ce)
 * x = ε², y = ln(qe)
 * Slope = -β
 * Intercept = ln(qm)
 * E = 1 / √(2β)
 */

import { ModelDefinition } from '@/models/types';

const R = 8.314; // J/(mol·K)

export const dubinin: ModelDefinition = {
  id: 'dubinin',
  name: 'Dubinin-Radushkevich',
  category: 'isotherm',
  description:
    'Determines whether adsorption is physical or chemical based on the mean free energy of adsorption (E). Requires temperature input.',
  equationLatex: 'ln(qe) = ln(qm) - βε²',
  xLabel: 'ε² (J²/mol²)',
  yLabel: 'ln(qe)',
  inputColumns: [
    { key: 'C0', label: 'C0', unit: 'mg/L' },
    { key: 'qe', label: 'qe', unit: 'mg/g' },
  ],
  linearize(data, extras) {
    const T = extras?.temperature ?? 298;
    return data.map((row) => {
      const C0 = row.C0;
      const qe = row.qe;
      if (C0 === undefined || qe === undefined) return null;
      const Ce = C0 - qe;
      if (Ce <= 0 || qe <= 0) return null;
      
      const epsilon = R * T * Math.log(1 + 1 / Ce);
      const epsilonSquared = epsilon * epsilon;
      
      return { x: epsilonSquared, y: Math.log(qe) };
    });
  },
  computeParams(reg, _data, extras) {
    const T = extras?.temperature ?? 298;
    const beta = -reg.slope;
    const qm = Math.exp(reg.intercept);
    
    // Mean free energy
    const E = beta > 0 ? 1 / Math.sqrt(2 * beta) : 0;
    
    return [
      { name: 'Maximum adsorption capacity', symbol: 'qm', unit: 'mg/g', value: qm },
      { name: 'D-R constant', symbol: 'β', unit: 'mol²/J²', value: beta },
      { name: 'Mean free energy', symbol: 'E', unit: 'J/mol', value: E },
      { name: 'Temperature used', symbol: 'T', unit: 'K', value: T },
      { name: 'Slope (-β)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept (ln qm)', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Ce = C0 − qe for each data point',
    'Calculate Polanyi Potential ε = RT ln(1 + 1/Ce) (where T is in Kelvin)',
    'Calculate ε²',
    'Compute ln(qe) for each data point',
    'Plot ε² (x-axis) vs ln(qe) (y-axis)',
    'Perform linear regression: Slope = -β, Intercept = ln(qm)',
    'Calculate qm = exp(Intercept)',
    'Calculate mean free energy E = 1 / √(2β) to determine adsorption nature',
  ],
};
