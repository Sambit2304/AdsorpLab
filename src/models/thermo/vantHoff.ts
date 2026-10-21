/**
 * Thermodynamics Model: Van't Hoff Equation
 * ln(Kc) = -ΔH°/(RT) + ΔS°/R
 *
 * This implementation processes time-series OD data grouped by temperature.
 * 
 * Input: Initial conc, Temperature (K), Time (min), OD
 * 
 * Intermediates:
 *   Conc. = (OD - 0.0338) / 0.0935
 *   Real conc. (Ce) = Conc. * 1 (Dilution factor)
 *   Removal (Ca) = Initial conc. - Real conc.
 *   Kc = Ca / Ce
 * 
 * Equilibrium condition:
 *   For each Temperature group, the row with the maximum time is taken as equilibrium.
 * 
 * Graph: 
 *   x = 1/T(Kelvin)
 *   y = ln(Kc)
 */

import { ModelDefinition } from '@/models/types';

export const vantHoff: ModelDefinition = {
  id: 'vantHoff',
  name: "Van't Hoff Equation",
  category: 'thermodynamics',
  description:
    'Determines standard enthalpy (ΔH) and entropy (ΔS) by evaluating the equilibrium constant at different temperatures.',
  equationLatex: 'ln(Kc) = (ΔH/R)(1/T) + (ΔS/R)',
  xLabel: '1/T (K⁻¹)',
  yLabel: 'ln(Kc)',
  inputColumns: [
    { key: 'C0', label: 'Initial conc', unit: 'mg/L' },
    { key: 'Temperature', label: 'Temperature', unit: 'K' },
    { key: 't', label: 'Time', unit: 'min' },
    { key: 'OD', label: 'OD', unit: '' },
  ],
  linearize(data) {
    // 1. Group valid data by Temperature
    const groups: Record<number, Record<string, number>[]> = {};
    
    data.forEach((row) => {
      const C0 = row.C0;
      const TempK = row.Temperature;
      const t = row.t;
      const OD = row.OD;

      if (C0 === undefined || TempK === undefined || t === undefined || OD === undefined) return;
      
      if (!groups[TempK]) groups[TempK] = [];
      groups[TempK].push(row);
    });

    // 2. For each temperature group, find the equilibrium point (max time)
    const linearizedPoints = [];
    
    for (const [tempStr, rows] of Object.entries(groups)) {
      const TempK = parseFloat(tempStr);
      
      // Find row with max time
      let maxTimeRow = rows[0];
      for (const row of rows) {
        if (row.t > maxTimeRow.t) {
          maxTimeRow = row;
        }
      }

      // 3. Calculate metrics for the equilibrium point
      const OD = maxTimeRow.OD;
      const C0 = maxTimeRow.C0;
      
      const conc = (OD - 0.0338) / 0.0935;
      const Ce = conc * 1; // Real conc.
      const Ca = C0 - Ce; // Removal
      
      if (Ce <= 0 || Ca <= 0) continue; // Kc would be invalid/negative
      
      const Kc = Ca / Ce;
      const lnKc = Math.log(Kc); // Natural log
      
      const invT = 1 / TempK;
      
      linearizedPoints.push({ x: invT, y: lnKc, tempK: TempK });
    }

    return linearizedPoints;
  },
  computeParams(reg, data) {
    const R = 8.314; // J/(mol K)
    
    // ΔH = 8.314 * slope
    // ΔS = 8.314 * intercept
    const dH_J = R * reg.slope;
    const dS = R * reg.intercept;

    const params = [
      { name: 'Enthalpy change', symbol: 'ΔH', unit: 'J/mol', value: dH_J },
      { name: 'Entropy change', symbol: 'ΔS', unit: 'J mol⁻¹ K⁻¹', value: dS },
      { name: 'Slope', symbol: 'Slope', unit: '', value: reg.slope },
      { name: 'Intercept', symbol: 'Intercept', unit: '', value: reg.intercept },
      { name: 'R²', symbol: 'R²', unit: '', value: reg.rSquared },
    ];

    // Re-group data by Temperature to find equilibrium points for ΔG
    const groups: Record<number, Record<string, number>[]> = {};
    
    if (data && data.length > 0) {
      data.forEach((row) => {
        const C0 = row.C0;
        const TempK = row.Temperature;
        const t = row.t;
        const OD = row.OD;

        if (C0 === undefined || TempK === undefined || t === undefined || OD === undefined) return;
        
        if (!groups[TempK]) groups[TempK] = [];
        groups[TempK].push(row);
      });

      for (const [tempStr, rows] of Object.entries(groups)) {
        const T = parseFloat(tempStr);
        
        // Find row with max time
        let maxTimeRow = rows[0];
        for (const row of rows) {
          if (row.t > maxTimeRow.t) {
            maxTimeRow = row;
          }
        }

        const conc = (maxTimeRow.OD - 0.0338) / 0.0935;
        const Ce = conc * 1;
        const Ca = maxTimeRow.C0 - Ce;
        
        if (Ce > 0 && Ca > 0) {
          const Kc = Ca / Ce;
          const lnKc = Math.log(Kc);
          
          const dG_J = -8.314 * T * lnKc;
          
          params.push({
            name: `Gibbs Free Energy at ${T.toFixed(2)} K`,
            symbol: `ΔG(${T.toFixed(2)}K)`,
            unit: 'J/mol',
            value: dG_J,
          });
        }
      }
    }

    return params;
  },
  steps: [
    'Group data by Temperature (already in Kelvin)',
    'For each temperature, identify the equilibrium point (maximum Time)',
    'Calculate Conc. = (OD - 0.0338) / 0.0935',
    'Calculate Ce (Real conc.) = Conc. × 1',
    'Calculate Ca (Removal) = Initial conc. − Ce',
    'Calculate Kc = Ca / Ce',
    'Plot 1/T (x-axis) vs ln(Kc) (y-axis) for the equilibrium points',
    'Linear regression → ΔH° = Slope × 8.314',
    'Linear regression → ΔS° = Intercept × 8.314',
    'For each T: ΔG° = −8.314 × T × ln(Kc) (J/mol)',
  ],
};
