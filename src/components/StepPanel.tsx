'use client';

import React from 'react';
import { ListChecks } from 'lucide-react';

interface StepPanelProps {
  title: string;
  steps: string[];
}

export default function StepPanel({ title, steps }: StepPanelProps) {
  return (
    <div className="glass-card p-5 overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-purple-500/10 flex-shrink-0">
          <ListChecks className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <h3 className="text-sm font-semibold text-text-primary truncate">{title}</h3>
      </div>
      <ol className="space-y-2.5">
        {steps.map((step, idx) => (
          <li key={idx} className="flex gap-3 min-w-0">
            <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full
                             bg-accent-soft text-accent text-xs font-bold mt-0.5">
              {idx + 1}
            </span>
            <span className="text-sm text-text-secondary leading-relaxed break-words min-w-0">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
