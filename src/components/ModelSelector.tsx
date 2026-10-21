'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { ModelDefinition } from '@/models/types';

interface ModelSelectorProps {
  models: ModelDefinition[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function ModelSelector({ models, selectedId, onSelect }: ModelSelectorProps) {
  const selected = models.find((m) => m.id === selectedId);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-text-secondary">Select Model</label>
      <div className="relative">
        <select
          value={selectedId}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full appearance-none bg-input-bg border border-input-border rounded-xl px-4 py-3
                     text-text-primary text-sm font-medium cursor-pointer
                     focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50
                     transition-all hover:border-accent/30"
        >
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
      </div>
      {selected && (
        <p className="text-xs text-text-tertiary mt-1 leading-relaxed">{selected.description}</p>
      )}
    </div>
  );
}
