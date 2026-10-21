/**
 * Error Metrics for model fit evaluation.
 */

export interface ErrorMetrics {
  rmse: number;
  sse: number;
  chiSquare: number | null;
}

/**
 * Root Mean Square Error
 */
export function rmse(observed: number[], predicted: number[]): number {
  const n = observed.length;
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += (observed[i] - predicted[i]) ** 2;
  }
  return Math.sqrt(sum / n);
}

/**
 * Sum of Squared Errors
 */
export function sse(observed: number[], predicted: number[]): number {
  let sum = 0;
  for (let i = 0; i < observed.length; i++) {
    sum += (observed[i] - predicted[i]) ** 2;
  }
  return sum;
}

/**
 * Chi-Square statistic (non-linear goodness of fit)
 * χ² = Σ[(observed - predicted)² / predicted]
 * Returns null if any predicted value is zero.
 */
export function chiSquare(observed: number[], predicted: number[]): number | null {
  let sum = 0;
  for (let i = 0; i < observed.length; i++) {
    if (Math.abs(predicted[i]) < 1e-15) return null;
    sum += (observed[i] - predicted[i]) ** 2 / Math.abs(predicted[i]);
  }
  return sum;
}

/**
 * Compute all error metrics at once.
 */
export function computeErrorMetrics(observed: number[], predicted: number[]): ErrorMetrics {
  return {
    rmse: rmse(observed, predicted),
    sse: sse(observed, predicted),
    chiSquare: chiSquare(observed, predicted),
  };
}
