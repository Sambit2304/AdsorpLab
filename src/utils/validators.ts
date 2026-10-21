/**
 * Data validators for input sanity checking.
 */

export interface ValidationError {
  row: number;
  column: string;
  message: string;
}

/**
 * Validate that all required columns exist and contain positive numbers.
 */
export function validateData(
  data: Record<string, number>[],
  requiredColumns: string[],
  options?: {
    positiveOnly?: boolean;
    nonZero?: boolean;
  }
): ValidationError[] {
  const errors: ValidationError[] = [];
  const { positiveOnly = false, nonZero = false } = options ?? {};

  data.forEach((row, idx) => {
    for (const col of requiredColumns) {
      if (row[col] === undefined || row[col] === null) {
        errors.push({ row: idx + 1, column: col, message: `Missing value for ${col}` });
      } else if (isNaN(row[col])) {
        errors.push({ row: idx + 1, column: col, message: `${col} must be a number` });
      } else if (positiveOnly && row[col] < 0) {
        errors.push({ row: idx + 1, column: col, message: `${col} must be positive` });
      } else if (nonZero && row[col] === 0) {
        errors.push({ row: idx + 1, column: col, message: `${col} must be non-zero` });
      }
    }
  });

  return errors;
}

/**
 * Check minimum data points for regression.
 */
export function hasMinimumPoints(data: Record<string, number>[], min: number = 3): boolean {
  return data.length >= min;
}
