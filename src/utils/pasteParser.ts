/**
 * Paste Parser — handles pasted tabular data from Excel/Google Sheets.
 * Expects tab-separated or space-separated values with optional header row.
 */

export function parsePaste(pastedText: string, expectedColumns: string[]): Record<string, number>[] {
  const lines = pastedText.trim().split(/\r?\n/);
  if (lines.length === 0) return [];

  // Detect delimiter: tab first, then multiple spaces, then comma
  const firstLine = lines[0];
  let delimiter: RegExp;
  if (firstLine.includes('\t')) {
    delimiter = /\t/;
  } else if (firstLine.includes(',')) {
    delimiter = /,/;
  } else {
    delimiter = /\s+/;
  }

  // Check if first line looks like headers (contains non-numeric values)
  const firstValues = firstLine.split(delimiter).map((v) => v.trim());
  const firstLineIsHeader = firstValues.some((v) => isNaN(parseFloat(v)) && v.length > 0);

  let dataStartIdx: number;

  if (firstLineIsHeader) {
    dataStartIdx = 1;
  } else {
    dataStartIdx = 0;
  }

  // Always use the expected column keys from the app, regardless of what the pasted headers are named
  const headers = expectedColumns;

  const rows: Record<string, number>[] = [];
  for (let i = dataStartIdx; i < lines.length; i++) {
    const values = lines[i].split(delimiter).map((v) => v.trim());
    if (values.length === 0 || (values.length === 1 && values[0] === '')) continue;

    const row: Record<string, number> = {};
    let valid = true;
    for (let j = 0; j < headers.length && j < values.length; j++) {
      const num = parseFloat(values[j]);
      if (isNaN(num)) {
        valid = false;
        break;
      }
      row[headers[j]] = num;
    }
    if (valid && Object.keys(row).length > 0) {
      rows.push(row);
    }
  }

  return rows;
}
