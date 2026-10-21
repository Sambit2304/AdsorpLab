/**
 * Temkin Isotherm Model
 * Reference Guide: Qe = B ln(AT) + B ln(Ce),  B = RT/b
 *
 * Input: C0, Qe → auto-computes Ce = C0 − Qe
 * x = ln Ce, y = Qe
 * Slope = B, Intercept = B·ln(AT)
 * AT = exp(intercept/B), b = RT/B
 */

import { ModelDefinition } from '@/models/types';

const R = 8.314; // J/(mol·K), universal gas constant

export const temkin: ModelDefinition = {
  id: 'temkin',
  name: 'Temkin',
  category: 'isotherm',
  description:
    'Assumes heat of adsorption decreases linearly with coverage due to adsorbent–adsorbate interactions. Requires temperature input.',
  equationLatex: 'Qe = B*ln(AT) + B*ln(Ce)',
  xLabel: 'ln(Ce)',
  yLabel: 'Qe (mg/g)',
  inputColumns: [
    { key: 'C0', label: 'C0', unit: 'mg/L' },
    { key: 'qe', label: 'Qe', unit: 'mg/g' },
  ],
  linearize(data) {
    return data.map((row) => {
      const C0 = row.C0;
      const qe = row.qe;
      if (C0 === undefined || qe === undefined) return null;
      const Ce = C0 - qe;
      if (Ce <= 0) return null;
      return { x: Math.log(Ce), y: qe }; // natural log
    });
  },
  computeParams(reg, _data, extras) {
    const T = extras?.temperature ?? 298; // default 25°C = 298 K
    const B = reg.slope; // slope = B = RT/b
    const b = B === 0 ? 0 : (R * T) / B;
    const AT = B === 0 ? 0 : Math.exp(reg.intercept / B);
    return [
      { name: 'Temkin equilibrium constant', symbol: 'AT', unit: 'L/g', value: AT },
      { name: 'Temkin constant B (= RT/b)', symbol: 'B', unit: 'J/mol', value: B },
      { name: 'Temkin heat of adsorption constant', symbol: 'b', unit: 'J/mol', value: b },
      { name: 'Temperature used', symbol: 'T', unit: 'K', value: T },
      { name: 'Slope (B)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept (B·ln AT)', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Ce = C0 − Qe for each data point',
    'Compute ln(Ce) for each data point (natural log)',
    'Plot ln(Ce) (x-axis) vs Qe (y-axis)',
    'Perform linear regression: Slope = B, Intercept = B·ln(AT)',
    'B = Slope (Temkin constant = RT/b)',
    'AT = exp(Intercept / B)',
    'b = RT / B   (R = 8.314 J mol⁻¹ K⁻¹, T in Kelvin)',
  ],
};
