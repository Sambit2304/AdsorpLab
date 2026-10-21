/**
 * Langmuir Isotherm Model
 * Reference Guide: Ce/qe = 1/(KL·qmax) + Ce/qmax
 *
 * Input: C0, qe → auto-computes Ce = C0 − qe
 * x = Ce, y = Ce/qe
 * qmax = 1/slope, KL = slope/intercept
 * RL = 1/(1 + KL·C0)
 */

import { ModelDefinition } from '@/models/types';

export const langmuir: ModelDefinition = {
  id: 'langmuir',
  name: 'Langmuir',
  category: 'isotherm',
  description:
    'Assumes monolayer adsorption on a homogeneous surface with a finite number of identical sites.',
  equationLatex: 'Ce/qe = 1/(KL·qmax) + Ce/qmax',
  xLabel: 'Ce (mg/L)',
  yLabel: 'Ce/qe (g/L)',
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
      if (qe === 0) return null;
      return { x: Ce, y: Ce / qe };
    });
  },
  computeParams(reg, data) {
    const qmax = reg.slope === 0 ? 0 : 1 / reg.slope;
    const KL = reg.intercept === 0 ? 0 : reg.slope / reg.intercept;

    // Use first C0 for a single representative RL
    const C0_first = data.length > 0 ? data[0].C0 ?? 0 : 0;
    const RL = C0_first > 0 ? 1 / (1 + KL * C0_first) : 0;

    return [
      { name: 'Maximum adsorption capacity', symbol: 'qmax', unit: 'mg/g', value: qmax },
      { name: 'Langmuir constant', symbol: 'KL', unit: 'L/mg', value: KL },
      { name: 'Separation factor', symbol: 'RL', unit: '', value: RL },
      { name: 'Slope (1/qmax)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept (1/(KL·qmax))', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Ce = C0 − qe for each data point',
    'Plot Ce (x-axis) vs Ce/qe (y-axis)',
    'Perform linear regression to obtain slope and intercept',
    'Slope = 1/qmax → qmax = 1/slope',
    'Intercept = 1/(KL·qmax) → KL = slope/intercept',
    'RL = 1/(1 + KL·C0) — separation factor (0 < RL < 1 = favorable)',
    'R² indicates goodness of fit (closer to 1 = better)',
  ],
};
