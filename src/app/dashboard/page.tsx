'use client';

import React from 'react';
import Link from 'next/link';
import { Beaker, Activity, Thermometer, ArrowRight, FlaskConical } from 'lucide-react';

const analyses = [
  {
    href: '/isotherm',
    icon: Beaker,
    title: 'Isotherm Analysis',
    description:
      'Determine maximum adsorption capacity and binding constants using Langmuir, Freundlich, Temkin, and Dubinin-Radushkevich models.',
    models: ['Langmuir', 'Freundlich', 'Temkin', 'Dubinin-Radushkevich'],
    inputFormat: 'Ce (mg/L) vs qe (mg/g)',
    gradient: 'from-blue-600 to-cyan-600',
    gradientBg: 'from-blue-500/8 to-cyan-500/8',
  },
  {
    href: '/kinetics',
    icon: Activity,
    title: 'Kinetics Analysis',
    description:
      'Study adsorption rate and mechanism using time-dependent capacity data with PFO, PSO, Elovich, and Weber-Morris models.',
    models: ['Pseudo-First-Order', 'Pseudo-Second-Order', 'Elovich', 'Weber-Morris'],
    inputFormat: 'Time (min) vs qt (mg/g)',
    gradient: 'from-purple-600 to-pink-600',
    gradientBg: 'from-purple-500/8 to-pink-500/8',
  },
  {
    href: '/thermodynamics',
    icon: Thermometer,
    title: 'Thermodynamics Analysis',
    description:
      "Calculate ΔG, ΔH, and ΔS using Van't Hoff equation. Determine if adsorption is spontaneous and exo/endothermic.",
    models: ["Van't Hoff"],
    inputFormat: 'Temperature (K) vs Kc',
    gradient: 'from-cyan-600 to-emerald-600',
    gradientBg: 'from-cyan-500/8 to-emerald-500/8',
  },
];

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg">
          <FlaskConical className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Analysis Dashboard</h1>
          <p className="text-sm text-text-tertiary">Choose an analysis type to get started</p>
        </div>
      </div>

      {/* Analysis Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {analyses.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group glass-card p-6 transition-all duration-300 hover:-translate-y-1
                         hover:shadow-lg"
            >
              {/* Icon */}
              <div
                className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${item.gradient} mb-5
                            shadow-lg group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>

              {/* Title & Desc */}
              <h2 className="text-xl font-semibold text-text-primary mb-2 group-hover:text-accent transition-colors">
                {item.title}
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">{item.description}</p>

              {/* Models */}
              <div className="mb-4">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Models</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.models.map((model) => (
                    <span
                      key={model}
                      className="px-2.5 py-1 text-xs rounded-md bg-surface-elevated text-text-secondary border border-border-subtle"
                    >
                      {model}
                    </span>
                  ))}
                </div>
              </div>



              {/* CTA */}
              <div className="flex items-center gap-2 text-sm font-medium text-text-tertiary group-hover:text-accent transition-colors">
                Start Analysis
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
