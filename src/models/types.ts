/**
 * Shared model interface — every model exports one object conforming to this shape.
 * Adding a new model = new file + one line in index.ts registry.
 */

import { RegressionPoint, RegressionResult } from '@/calculations/regression';

export interface ModelParameter {
  name: string;
  symbol: string;
  unit: string;
  value: number;
}

export interface ModelDefinition {
  id: string;
  name: string;
  category: 'isotherm' | 'kinetics' | 'thermodynamics';
  /** Human-readable description */
  description: string;
  /** LaTeX string of the linearized equation */
  equationLatex: string;
  /** Labels for the linearized X and Y axes */
  xLabel: string;
  yLabel: string;
  /** Column labels the user inputs (raw data) */
  inputColumns: { key: string; label: string; unit: string }[];
  /**
   * Transform raw data rows into linearized {x, y} points for regression.
   * Returns null for rows that can't be linearized (e.g. log of negative).
   */
  linearize: (data: Record<string, number>[], extras?: Record<string, number>) => (RegressionPoint | null)[];
  /**
   * Derive physical parameters from regression results.
   * Extra data (e.g. temperature) passed via `extras`.
   */
  computeParams: (
    reg: RegressionResult,
    data: Record<string, number>[],
    extras?: Record<string, number>
  ) => ModelParameter[];
  /**
   * Step-by-step explanation for the calculation panel.
   */
  steps: string[];
}
