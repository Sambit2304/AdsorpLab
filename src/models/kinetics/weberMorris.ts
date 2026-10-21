/**
 * Weber-Morris Intra-Particle Diffusion Model
 * Reference Guide: qt = kid * t^0.5 + C
 *
 * Input: Initial conc (C0), Temperature, Time (t), OD, qe
 * Auto-computes: 
 *   Conc. = (OD - 0.0338) / 0.0935
 *   Final conc. = Conc. * 1
 *   Removal = C0 - Final conc.
 *   qt = (Removal * 0.1) / 0.1
 * x = t^0.5, y = qt
 * Slope = kid
 * Intercept = C
 */

import { ModelDefinition } from '@/models/types';

export const weberMorris: ModelDefinition = {
  id: 'weberMorris',
  name: 'Weber-Morris',
  category: 'kinetics',
  description:
    'Evaluates whether intra-particle diffusion is the rate-limiting step during the adsorption process.',
  equationLatex: 'qt = kid*t^{0.5} + C',
  xLabel: 't^0.5 (min^0.5)',
  yLabel: 'qt (mg/g)',
  inputColumns: [
    { key: 'C0', label: 'Initial conc', unit: 'mg/L' },
    { key: 'Temperature', label: 'Temperature', unit: 'K' },
    { key: 't', label: 'Time', unit: 'min' },
    { key: 'OD', label: 'OD', unit: '' },
    { key: 'qe', label: 'qe', unit: 'mg/g' },
  ],
  linearize(data) {
    return data.map((row) => {
      const t = row.t;
      if (t === undefined || t < 0 || row.C0 === undefined || row.OD === undefined) return null;
      
      const OD = row.OD;
      const C0 = row.C0;
      
      const conc = (OD - 0.0338) / 0.0935;
      const finalConc = conc * 1;
      const removal = C0 - finalConc;
      const qt = (removal * 0.1) / 0.1;
      
      return { x: Math.sqrt(t), y: qt }; // t^0.5
    });
  },
  computeParams(reg) {
    return [
      { name: 'Intra-particle diffusion rate constant', symbol: 'kid', unit: 'mg g⁻¹ min⁻⁰.⁵', value: reg.slope },
      { name: 'Boundary layer effect constant', symbol: 'C', unit: 'mg/g', value: reg.intercept },
      { name: 'Slope (kid)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept (C)', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Conc. = (OD - 0.0338) / 0.0935',
    'Calculate Final conc. = Conc. × 1',
    'Calculate Removal = Initial conc. − Final conc.',
    'Calculate qt = (Removal × 0.1) / 0.1',
    'Compute t^0.5 (square root of time) for each data point',
    'Plot t^0.5 (x-axis) vs qt (y-axis)',
    'Perform linear regression: Slope = kid, Intercept = C',
  ],
};
