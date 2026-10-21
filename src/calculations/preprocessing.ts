/**
 * Preprocessing Pipeline — verified from user's actual Excel sheets.
 * Converts raw absorbance readings → equilibrium concentration → adsorption capacity.
 *
 * Step 1: Calibration   → Conc = (Abs − intercept) / slope
 * Step 2: Dilution      → RealConc = Conc × DilutionFactor
 * Step 3: Removal       → Removal = C₀ − RealConc; Removal% = (Removal/C₀) × 100
 * Step 4: Capacity      → qe = (C₀ − RealConc) × V / m
 */

export interface CalibrationParams {
  slope: number;
  intercept: number;
}

export interface PreprocessingParams {
  C0: number;           // initial concentration (mg/L)
  volume: number;       // solution volume (L)
  mass: number;         // adsorbent mass (g)
  dilutionFactor: number; // dilution factor (1 if none)
}

export interface PreprocessedRow {
  absorbance: number;
  concentration: number;
  realConcentration: number;
  removalAmount: number;
  removalPercent: number;
  capacity: number; // qe or qt
}

/**
 * Step 1: Convert absorbance to concentration using calibration curve.
 * Conc = (Abs − intercept) / slope
 */
export function calibrate(absorbance: number, cal: CalibrationParams): number {
  if (Math.abs(cal.slope) < 1e-15) return 0;
  return (absorbance - cal.intercept) / cal.slope;
}

/**
 * Step 2: Apply dilution factor.
 */
export function applyDilution(concentration: number, dilutionFactor: number): number {
  return concentration * dilutionFactor;
}

/**
 * Step 3: Compute removal amount and percentage.
 */
export function computeRemoval(C0: number, realConc: number): { amount: number; percent: number } {
  const amount = C0 - realConc;
  const percent = C0 === 0 ? 0 : (amount / C0) * 100;
  return { amount, percent };
}

/**
 * Step 4: Compute adsorption capacity.
 * qe = (C₀ − Ce) × V / m
 */
export function computeCapacity(C0: number, realConc: number, volume: number, mass: number): number {
  if (mass === 0) return 0;
  return ((C0 - realConc) * volume) / mass;
}

/**
 * Full preprocessing pipeline: absorbance → qe/qt.
 */
export function preprocessRow(
  absorbance: number,
  cal: CalibrationParams,
  params: PreprocessingParams
): PreprocessedRow {
  const concentration = calibrate(absorbance, cal);
  const realConcentration = applyDilution(concentration, params.dilutionFactor);
  const { amount: removalAmount, percent: removalPercent } = computeRemoval(
    params.C0,
    realConcentration
  );
  const capacity = computeCapacity(params.C0, realConcentration, params.volume, params.mass);

  return {
    absorbance,
    concentration,
    realConcentration,
    removalAmount,
    removalPercent,
    capacity,
  };
}

/**
 * Preprocess an array of absorbance readings.
 */
export function preprocessAll(
  absorbances: number[],
  cal: CalibrationParams,
  params: PreprocessingParams
): PreprocessedRow[] {
  return absorbances.map((abs) => preprocessRow(abs, cal, params));
}
