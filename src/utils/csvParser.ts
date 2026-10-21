/**
 * CSV Parser — handles CSV file uploads and conversion to data rows.
 */

export function parseCSV(csvText: string): Record<string, number>[] {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  // First line = headers
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));

  const rows: Record<string, number>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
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

/**
 * Read a File object as text, then parse as CSV.
 */
export function readCSVFile(file: File): Promise<Record<string, number>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      resolve(parseCSV(text));
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
