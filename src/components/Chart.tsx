'use client';

import React, { useRef, useCallback, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

interface ChartProps {
  data: { x: number; y: number }[];
  slope: number;
  intercept: number;
  rSquared: number;
  xLabel: string;
  yLabel: string;
  title: string;
}

export default function Chart({
  data,
  slope,
  intercept,
  rSquared,
  xLabel,
  yLabel,
  title,
}: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  // Theme-dependent chart colors
  const isDark = theme === 'dark';
  const colors = {
    grid: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(100,116,139,0.12)',
    tick: isDark ? '#94a3b8' : '#64748b',
    axisLabel: isDark ? '#8b95a5' : '#475569',
    axisLine: isDark ? 'rgba(148,163,184,0.15)' : 'rgba(100,116,139,0.25)',
    tooltipBg: isDark ? '#1e293b' : '#ffffff',
    tooltipBorder: isDark ? 'rgba(148,163,184,0.15)' : 'rgba(100,116,139,0.2)',
    tooltipText: isDark ? '#e5e7eb' : '#1e293b',
    regression: isDark ? '#60a5fa' : '#3b82f6',
    scatter: isDark ? '#f472b6' : '#ec4899',
    exportBg: isDark ? '#0c1220' : '#ffffff',
  };

  // Compute axis domains with padding
  const { xDomain, yDomain, linePoints } = useMemo(() => {
    const xValues = data.map((d) => d.x);
    const yValues = data.map((d) => d.y);

    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);
    const xPad = (xMax - xMin) * 0.08 || 1;

    // Regression line endpoints
    const lp = [
      { x: xMin - xPad, y: slope * (xMin - xPad) + intercept },
      { x: xMax + xPad, y: slope * (xMax + xPad) + intercept },
    ];

    const allY = [...yValues, ...lp.map((p) => p.y)];
    const yMin = Math.min(...allY);
    const yMax = Math.max(...allY);
    const yPad = (yMax - yMin) * 0.12 || 0.5;

    return {
      xDomain: [xMin - xPad, xMax + xPad] as [number, number],
      yDomain: [yMin - yPad, yMax + yPad] as [number, number],
      linePoints: lp,
    };
  }, [data, slope, intercept]);

  const eqSign = intercept >= 0 ? '+' : '−';
  const eqStr = `y = ${slope.toFixed(4)}x ${eqSign} ${Math.abs(intercept).toFixed(4)}`;

  const handleExport = useCallback(() => {
    const svgElement = chartRef.current?.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      if (ctx) {
        ctx.scale(2, 2);
        ctx.fillStyle = colors.exportBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
      const link = document.createElement('a');
      link.download = `${title.replace(/\s+/g, '_')}_chart.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }, [title, colors.exportBg]);

  return (
    <div className="glass-card p-5 overflow-hidden">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="text-lg font-semibold text-text-primary break-words min-w-0">{title}</h3>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
                     bg-surface-elevated border border-border text-text-secondary
                     hover:text-text-primary hover:border-accent/30 transition-colors flex-shrink-0"
        >
          <Download className="w-3.5 h-3.5" /> PNG
        </button>
      </div>

      {/* Equation + R² overlay */}
      <div className="flex items-center gap-3 mb-3 px-3 py-2 bg-surface-elevated rounded-lg border border-border-subtle flex-wrap">
        <span className="text-sm text-accent font-mono break-all">{eqStr}</span>
        <span className="text-sm text-text-muted hidden sm:inline">|</span>
        <span className="text-sm font-mono whitespace-nowrap">
          <span className="text-text-tertiary">R² = </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{rSquared.toFixed(6)}</span>
        </span>
      </div>

      <div ref={chartRef} className="w-full h-80 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 30, left: 20, bottom: 45 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis
              dataKey="x"
              type="number"
              domain={xDomain}
              tick={{ fill: colors.tick, fontSize: 11 }}
              tickFormatter={(v: number) => Number.isInteger(v) ? v.toString() : v.toFixed(2)}
              label={{ value: xLabel, position: 'bottom', offset: 15, fill: colors.axisLabel, fontSize: 12 }}
              stroke={colors.axisLine}
              name="x"
            />
            <YAxis
              dataKey="y"
              type="number"
              domain={yDomain}
              tick={{ fill: colors.tick, fontSize: 11 }}
              tickFormatter={(v: number) => v.toFixed(2)}
              label={{ value: yLabel, angle: -90, position: 'insideLeft', offset: -5, fill: colors.axisLabel, fontSize: 12 }}
              stroke={colors.axisLine}
              name="y"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.tooltipBg,
                border: `1px solid ${colors.tooltipBorder}`,
                borderRadius: '8px',
                fontSize: '12px',
                color: colors.tooltipText,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => {
                if (typeof value === 'number') return value.toFixed(4);
                return String(value ?? '');
              }}
            />
            <Legend
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: '12px', color: colors.tick, paddingTop: '15px' }}
            />

            {/* Data points scatter */}
            <Scatter
              data={data}
              fill={colors.scatter}
              name="Data Points"
              legendType="none"
            />

            {/* Regression line as a second scatter with line connection */}
            <Scatter
              data={linePoints}
              fill="none"
              line={{ stroke: colors.regression, strokeWidth: 2 }}
              shape={() => null}
              name="Regression Line"
              legendType="none"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
