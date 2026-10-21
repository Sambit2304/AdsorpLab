/**
 * Ordinary Least Squares (OLS) Linear Regression
 * Single source of truth for slope, intercept, R² across ALL models.
 */

export interface RegressionPoint {
  x: number;
  y: number;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  predict: (x: number) => number;
  points: RegressionPoint[];
  n: number;
}

/**
 * Performs OLS linear regression on an array of {x, y} points.
 * R² = 1 − SSres / SStot (universal formula, no shortcuts).
 */
export function linearRegression(points: RegressionPoint[]): RegressionResult {
  const n = points.length;
  if (n < 2) {
    return {
      slope: 0,
      intercept: 0,
      rSquared: 0,
      predict: () => 0,
      points,
      n,
    };
  }

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumX2 += p.x * p.x;
  }

  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-15) {
    return {
      slope: 0,
      intercept: sumY / n,
      rSquared: 0,
      predict: () => sumY / n,
      points,
      n,
    };
  }

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const yMean = sumY / n;

  let ssRes = 0;
  let ssTot = 0;

  for (const p of points) {
    const yPred = slope * p.x + intercept;
    ssRes += (p.y - yPred) ** 2;
    ssTot += (p.y - yMean) ** 2;
  }

  const rSquared = ssTot === 0 ? 1 : 1 - ssRes / ssTot;

  return {
    slope,
    intercept,
    rSquared,
    predict: (x: number) => slope * x + intercept,
    points,
    n,
  };
}
