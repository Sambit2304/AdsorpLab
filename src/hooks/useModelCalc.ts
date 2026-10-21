/**
 * useModelCalc — hook for running model calculations.
 * Connects DataTable data → model linearization → regression → results.
 */

'use client';

import { useState, useCallback } from 'react';
import { linearRegression, RegressionResult } from '@/calculations/regression';
import { ModelDefinition, ModelParameter } from '@/models/types';

export interface CalculationResult {
  model: ModelDefinition;
  regression: RegressionResult;
  params: ModelParameter[];
  linearizedData: { x: number; y: number }[];
}

export function useModelCalc() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculate = useCallback(
    (
      model: ModelDefinition,
      data: Record<string, number>[],
      extras?: Record<string, number>
    ) => {
      setIsCalculating(true);
      setError(null);

      try {
        if (data.length < 2) {
          throw new Error('Need at least 2 data points for regression');
        }

        // Linearize
        const linearized = model.linearize(data, extras);
        const validPoints = linearized.filter(
          (p): p is { x: number; y: number } => p !== null
        );

        if (validPoints.length < 2) {
          throw new Error(
            'Not enough valid data points after linearization. Check that values are positive where required (e.g., for log transforms).'
          );
        }

        // Regression
        const reg = linearRegression(validPoints);

        // Compute parameters
        const params = model.computeParams(reg, data, extras);

        setResult({
          model,
          regression: reg,
          params,
          linearizedData: validPoints,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Calculation failed');
        setResult(null);
      } finally {
        setIsCalculating(false);
      }
    },
    []
  );

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, error, isCalculating, calculate, clear };
}
