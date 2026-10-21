/**
 * Pseudo-First-Order (PFO) Kinetic Model
 * log(qe − qt) = log(qe) − (k1/2.303)·t
 *
 * Input: Initial conc (C0), Temperature, Time (t), OD, qe
 * 
 * Calculated attributes:
 *   Conc. = (OD - 0.0338) / 0.0935
 *   Final conc. = Conc. * Dilution factor (Dilution factor = 1)
 *   Removal = Initial conc. - Final conc.
 *   Removal% = (Removal / Initial conc.) * 100
 *   qt = (Removal * 0.1) / 0.1
 *   log(qe - qt) = log(qe) - (k1/2.303)*t
 *
 * Graph: log(qe - qt) vs Time
 *
 * After graph (from regression):
 *   k1 = Slope * 2.303
 *   qe = 10^intercept
 */

import { ModelDefinition } from '@/models/types';

export const pfo: ModelDefinition = {
  id: 'pfo',
  name: 'Pseudo-First-Order (PFO)',
  category: 'kinetics',
  description:
    'Lagergren\'s model — assumes rate of adsorption is proportional to the number of unoccupied sites.',
  equationLatex: 'log(qe − qt) = log(qe) − (k₁/2.303)·t',
  xLabel: 'Time (min)',
  yLabel: 'log(qe − qt)',
  inputColumns: [
    { key: 'C0', label: 'Initial conc', unit: 'mg/L' },
    { key: 'Temperature', label: 'Temperature', unit: 'K' },
    { key: 't', label: 'Time', unit: 'min' },
    { key: 'OD', label: 'OD', unit: '' },
    { key: 'qe', label: 'qe', unit: 'mg/g' },
  ],
  linearize(data) {
    return data.map((row) => {
      const C0 = row.C0;
      const t = row.t;
      const OD = row.OD;
      const qe = row.qe;

      if (C0 === undefined || t === undefined || OD === undefined || qe === undefined) return null;

      // Step 1: Conc. = (OD - 0.0338) / 0.0935
      const conc = (OD - 0.0338) / 0.0935;

      // Step 2: Final conc. = Conc. * Dilution factor (Dilution factor = 1)
      const dilutionFactor = 1;
      const finalConc = conc * dilutionFactor;

      // Step 3: Removal = Initial conc. - Final conc.
      const removal = C0 - finalConc;

      // Step 4: qt = (Removal * 0.1) / 0.1
      const qt = (removal * 0.1) / 0.1;

      // Step 5: log(qe - qt)
      const diff = qe - qt;
      if (diff <= 0) return null; // can't take log of zero/negative

      // base-10 log
      return { x: t, y: Math.log10(diff) };
    });
  },
  computeParams(reg) {
    // k1 = Slope * 2.303  (as specified by user)
    const k1 = reg.slope * 2.303;

    // qe = 10^intercept
    const qe = Math.pow(10, reg.intercept);

    return [
      { name: 'Rate constant', symbol: 'k₁', unit: 'min⁻¹', value: k1 },
      { name: 'qe (from intercept)', symbol: 'qe', unit: 'mg/g', value: qe },
      { name: 'Slope', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];
  },
  steps: [
    'Conc. = (OD - 0.0338) / 0.0935',
    'Final conc. = Conc. × Dilution factor  (Dilution factor = 1)',
    'Removal = Initial conc. − Final conc.',
    'Removal% = (Removal / Initial conc.) × 100',
    'qt = (Removal × 0.1) / 0.1',
    'log(qe − qt) for each time point (base-10 log)',
    'Plot Time (x-axis) vs log(qe − qt) (y-axis)',
    'Linear regression → k₁ = Slope × 2.303',
    'qe = 10^Intercept',
  ],
};
