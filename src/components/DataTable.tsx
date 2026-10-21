'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Plus, Trash2, Upload, ClipboardPaste, X } from 'lucide-react';
import { readCSVFile } from '@/utils/csvParser';
import { parsePaste } from '@/utils/pasteParser';

interface Column {
  key: string;
  label: string;
  unit: string;
}

interface DataTableProps {
  columns: Column[];
  data: Record<string, number>[];
  onDataChange: (data: Record<string, number>[]) => void;
}

export default function DataTable({ columns, data, onDataChange }: DataTableProps) {
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addRow = useCallback(() => {
    const newRow: Record<string, number> = {};
    // Do NOT pre-fill columns with 0 — leave empty so inputs display placeholder without leading zero clutter
    onDataChange([...data, newRow]);
  }, [data, onDataChange]);

  const deleteRow = useCallback(
    (index: number) => {
      onDataChange(data.filter((_, i) => i !== index));
    },
    [data, onDataChange]
  );

  const updateCell = useCallback(
    (rowIndex: number, colKey: string, value: string) => {
      const newData = [...data];
      const trimmed = value.trim();
      if (trimmed === '') {
        const rowCopy = { ...newData[rowIndex] };
        delete rowCopy[colKey];
        newData[rowIndex] = rowCopy;
      } else {
        const parsed = parseFloat(trimmed);
        newData[rowIndex] = { ...newData[rowIndex], [colKey]: isNaN(parsed) ? (trimmed as unknown as number) : parsed };
      }
      onDataChange(newData);
    },
    [data, onDataChange]
  );

  const handleCSVUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = await readCSVFile(file);
        if (parsed.length > 0) {
          onDataChange(parsed);
        }
      } catch {
        console.error('Failed to parse CSV');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [onDataChange]
  );

  const handlePaste = useCallback(() => {
    if (!pasteText.trim()) return;
    const parsed = parsePaste(
      pasteText,
      columns.map((c) => c.key)
    );
    if (parsed.length > 0) {
      onDataChange(parsed);
    }
    setPasteText('');
    setShowPasteModal(false);
  }, [pasteText, columns, onDataChange]);

  return (
    <div className="relative w-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <button
          onClick={addRow}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg
                     bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Row
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg
                     bg-surface-elevated text-text-secondary border border-border
                     hover:text-text-primary hover:border-border transition-colors"
        >
          <Upload className="w-4 h-4" /> CSV
        </button>
        <button
          onClick={() => setShowPasteModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg
                     bg-surface-elevated text-text-secondary border border-border
                     hover:text-text-primary hover:border-border transition-colors"
        >
          <ClipboardPaste className="w-4 h-4" /> Paste
        </button>
        {data.length > 0 && (
          <button
            onClick={() => onDataChange([])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg
                       bg-red-500/10 text-red-500 dark:text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt"
          onChange={handleCSVUpload}
          className="hidden"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border shadow-sm max-w-full">
        <table className="w-full text-sm min-w-[320px]">
          <thead>
            <tr className="bg-surface-elevated border-b border-border-subtle">
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-text-tertiary uppercase tracking-wider w-12 whitespace-nowrap">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3 py-2.5 text-left text-xs font-semibold text-text-tertiary uppercase tracking-wider whitespace-nowrap min-w-[120px]"
                >
                  {col.label}
                  {col.unit && (
                    <span className="ml-1 text-text-muted font-normal">({col.unit})</span>
                  )}
                </th>
              ))}
              <th className="px-3 py-2.5 w-10 whitespace-nowrap" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-3 py-8 text-center text-text-muted italic whitespace-normal break-words"
                >
                  No data yet. Add rows, upload CSV, or paste from Excel.
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="bg-background hover:bg-surface-elevated/50 transition-colors"
                >
                  <td className="px-3 py-2 text-text-muted font-mono text-xs whitespace-nowrap">
                    {rowIdx + 1}
                  </td>
                  {columns.map((col) => {
                    const rawVal = row[col.key];
                    const valStr = rawVal !== undefined && rawVal !== null && !Number.isNaN(rawVal) ? String(rawVal) : '';
                    return (
                      <td key={col.key} className="px-3 py-1.5 min-w-[120px]">
                        <input
                          type="number"
                          step="any"
                          value={valStr}
                          placeholder="0"
                          onChange={(e) => updateCell(rowIdx, col.key, e.target.value)}
                          className="w-full bg-input-bg border border-input-border rounded-md px-2.5 py-1.5
                                     text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/40
                                     focus:border-accent/50 transition-all placeholder:text-text-tertiary/40"
                        />
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 whitespace-nowrap">
                    <button
                      onClick={() => deleteRow(rowIdx)}
                      className="p-1 rounded-md text-text-muted hover:text-red-500 dark:hover:text-red-400
                                 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-overlay border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div className="flex items-center justify-between mb-4 gap-2">
              <h3 className="text-lg font-semibold text-text-primary truncate">Paste Data</h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="p-1 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-elevated transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-text-secondary mb-3 leading-relaxed break-words">
              Paste tab-separated or comma-separated data from Excel / Google Sheets.
              Include headers or they&apos;ll be auto-assigned as:{' '}
              <span className="text-accent font-mono text-xs break-all">
                {columns.map((c) => c.key).join(', ')}
              </span>
            </p>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`${columns.map((c) => c.key).join('\t')}\n10\t5.2\n20\t8.1\n...`}
              className="w-full h-40 bg-input-bg border border-input-border rounded-xl px-3 py-2.5
                         text-sm text-text-primary font-mono focus:outline-none focus:ring-2 focus:ring-accent/40
                         resize-none placeholder:text-text-tertiary/40"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 text-sm rounded-lg text-text-secondary hover:text-text-primary
                           hover:bg-surface-elevated transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePaste}
                className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium"
              >
                Import Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
