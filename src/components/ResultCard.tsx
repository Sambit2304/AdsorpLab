'use client';

import React from 'react';
import { ModelParameter } from '@/models/types';
import { TrendingUp } from 'lucide-react';

interface ResultCardProps {
  title: string;
  params: ModelParameter[];
  equation?: string;
}

export default function ResultCard({ title, params, equation }: ResultCardProps) {
  const rSquaredParam = params.find((p) => p.symbol === 'R²');
  const otherParams = params.filter((p) => p.symbol !== 'R²');

  const getRSquaredColor = (r2: number) => {
    if (r2 >= 0.99) return 'text-emerald-600 dark:text-emerald-400';
    if (r2 >= 0.95) return 'text-green-600 dark:text-green-400';
    if (r2 >= 0.9) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getRSquaredBg = (r2: number) => {
    if (r2 >= 0.99) return 'bg-emerald-500/10 border-emerald-500/20';
    if (r2 >= 0.95) return 'bg-green-500/10 border-green-500/20';
    if (r2 >= 0.9) return 'bg-yellow-500/10 border-yellow-500/20';
    return 'bg-red-500/10 border-red-500/20';
  };

  return (
    <div className="glass-card p-5 overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-soft flex-shrink-0">
          <TrendingUp className="w-5 h-5 text-accent" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary truncate">{title}</h3>
      </div>

      {/* R² Badge */}
      {rSquaredParam && (
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border mb-4 max-w-full
                      ${getRSquaredBg(rSquaredParam.value)}`}
        >
          <span className="text-xs font-medium text-text-tertiary">R²</span>
          <span className={`text-lg font-bold ${getRSquaredColor(rSquaredParam.value)}`}>
            {rSquaredParam.value.toFixed(6)}
          </span>
        </div>
      )}

      {/* Equation */}
      {equation && (
        <div className="mb-4 px-3 py-2 bg-surface-elevated rounded-lg border border-border-subtle overflow-x-auto">
          <p className="text-xs text-text-muted mb-0.5">Linearized Equation</p>
          <p className="text-sm text-accent font-mono whitespace-normal break-words">{equation}</p>
        </div>
      )}

      {/* Parameters List */}
      <div className="flex flex-col gap-2">
        {otherParams.map((param, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 px-3 py-2.5 bg-surface-elevated rounded-lg min-w-0"
          >
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-text-tertiary leading-snug break-words">{param.name}</span>
              <span className="text-xs text-text-muted font-mono">{param.symbol}</span>
            </div>
            <div className="text-right flex-shrink-0">
              <span className="text-sm font-semibold text-text-primary font-mono">
                {typeof param.value === 'number'
                  ? Math.abs(param.value) < 0.001 || Math.abs(param.value) > 100000
                    ? param.value.toExponential(4)
                    : param.value.toFixed(4)
                  : param.value}
              </span>
              {param.unit && (
                <span className="ml-1 text-xs text-text-muted font-sans">{param.unit}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
