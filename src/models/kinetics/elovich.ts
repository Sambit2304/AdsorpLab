/**
 * Elovich Kinetic Model
 * Reference Guide: qt = (1/β)ln(αβ) + (1/β)ln(t)
 *
 * Input: Initial conc (C0), Temperature, Time (t), OD, qe
 * Auto-computes: 
 *   Conc. = (OD - 0.0338) / 0.0935
 *   Final conc. = Conc. * 1
 *   Removal = C0 - Final conc.
 *   qt = (Removal * 0.1) / 0.1
 * x = ln(t), y = qt
 * Slope = 1/β → β = 1/slope
 * Intercept = (1/β)ln(αβ) → α = exp(intercept × β) / β
 */

import { ModelDefinition } from '@/models/types';

export const elovich: ModelDefinition = {
  id: 'elovich',
  name: 'Elovich',
  category: 'kinetics',
  description:
    'Describes chemisorption on heterogeneous surfaces. Assumes exponentially decreasing adsorption rate with increasing coverage.',
  equationLatex: 'qt = (1/β)*ln(αβ) + (1/β)*ln(t)',
  xLabel: 'ln(t)',
  yLabel: 'qt (mg/g)',
  inputColumns: [
    { key: 'C0', label: 'Initial conc', unit: 'mg/L' },
    { key: 'Temperature', label: 'Temperature', unit: '°C' },
    { key: 't', label: 'Time', unit: 'min' },
    { key: 'OD', label: 'OD', unit: '' },
    { key: 'qe', label: 'qe', unit: 'mg/g' },
  ],
  linearize(data) {
    return data.map((row) => {
      const t = row.t;
      if (t === undefined || t <= 0 || row.C0 === undefined || row.OD === undefined) return null;
      
      const OD = row.OD;
      const C0 = row.C0;
      
      const conc = (OD - 0.0338) / 0.0935;
      const finalConc = conc * 1;
      const removal = C0 - finalConc;
      const qt = (removal * 0.1) / 0.1;
      
      return { x: Math.log(t), y: qt }; // natural log
    });
  },
  computeParams(reg) {
    // Slope = 1/β → β = 1/slope
    const beta = reg.slope === 0 ? 0 : 1 / reg.slope;
    // Intercept = (1/β)·ln(αβ)
    // α = exp(Intercept × β) / β
    const alpha =
      reg.slope === 0 || beta === 0
        ? 0
        : Math.exp(reg.intercept * beta) / beta;
    return [
      { name: 'Initial adsorption rate', symbol: 'α', unit: 'mg g⁻¹ min⁻¹', value: alpha },
      { name: 'Desorption constant', symbol: 'β', unit: 'g/mg', value: beta },
      { name: 'Slope (1/β)', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept ((1/β)·ln(αβ))', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Calculate Conc. = (OD - 0.0338) / 0.0935',
    'Calculate Final conc. = Conc. × 1',
    'Calculate Removal = Initial conc. − Final conc.',
    'Calculate qt = (Removal × 0.1) / 0.1',
    'Compute ln(t) for each data point (natural log, t > 0)',
    'Plot ln(t) (x-axis) vs qt (y-axis)',
    'Perform linear regression: Slope = 1/β, Intercept = (1/β)·ln(αβ)',
    'β = 1 / Slope',
    'α = exp(Intercept × β) / β',
  ],
};
