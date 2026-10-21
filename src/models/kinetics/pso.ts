/**
 * Pseudo-Second-Order (PSO) Kinetic Model
 * t/qt = 1/(k2·qe²) + t/qe
 *
 * Input: Initial conc (C0), Temperature, Time (t), OD, qe
 *
 * Calculated attributes:
 *   Conc. = (OD - 0.0338) / 0.0935
 *   Final conc. = Conc. * Dilution factor (Dilution factor = 1)
 *   Removal = Initial conc. - Final conc.
 *   Removal% = (Removal / Initial conc.) * 100
 *   qt = (Removal * 0.1) / 0.1
 *   t/qt = 1/(k2·qe²) + t/qe
 *
 * Graph: t/qt vs Time
 *
 * After graph (from regression):
 *   qe = 1 / Slope (mg/g)
 *   k2 = 1 / (Intercept × qe²)
 */

import { ModelDefinition } from '@/models/types';

export const pso: ModelDefinition = {
  id: 'pso',
  name: 'Pseudo-Second-Order (PSO)',
  category: 'kinetics',
  description:
    'Ho & McKay model — assumes rate is proportional to the square of unoccupied sites. Often fits better than PFO.',
  equationLatex: 't/qt = 1/(k₂·qe²) + (1/qe)·t',
  xLabel: 'Time (min)',
  yLabel: 't/qt (min·g/mg)',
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

      if (C0 === undefined || t === undefined || OD === undefined) return null;

      // Step 1: Conc. = (OD - 0.0338) / 0.0935
      const conc = (OD - 0.0338) / 0.0935;

      // Step 2: Final conc. = Conc. * Dilution factor (= 1)
      const dilutionFactor = 1;
      const finalConc = conc * dilutionFactor;

      // Step 3: Removal = Initial conc. - Final conc.
      const removal = C0 - finalConc;

      // Step 4: qt = (Removal * 0.1) / 0.1
      const qt = (removal * 0.1) / 0.1;

      if (qt === 0) return null; // can't divide by zero

      // x = t, y = t/qt
      return { x: t, y: t / qt };
    });
  },
  computeParams(reg) {
    // qe = 1 / Slope (mg/g)
    const qe = reg.slope === 0 ? 0 : 1 / reg.slope;

    // k2 = 1 / (Intercept × qe²)
    const k2 = reg.intercept === 0 || qe === 0 ? 0 : 1 / (reg.intercept * qe * qe);

    // h = k2 · qe²
    const h = k2 * qe * qe;

    return [
      { name: 'qe (from slope)', symbol: 'qe', unit: 'mg/g', value: qe },
      { name: 'Rate constant', symbol: 'k₂', unit: 'g mg⁻¹ min⁻¹', value: k2 },
      { name: 'Initial adsorption rate', symbol: 'h', unit: 'mg g⁻¹ min⁻¹', value: h },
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
    'Compute t/qt for each time point',
    'Plot Time (x-axis) vs t/qt (y-axis)',
    'Linear regression → qe = 1 / Slope  (mg/g)',
    'k₂ = 1 / (Intercept × qe²)',
    'h (initial adsorption rate) = k₂ × qe²',
  ],
};
