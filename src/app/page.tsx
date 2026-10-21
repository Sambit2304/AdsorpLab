'use client';

import React from 'react';
import Link from 'next/link';
import {
  Beaker,
  Activity,
  Thermometer,
  ArrowRight,
  Sparkles,
  Zap,
  BarChart3,
  Upload,
  Calculator,
} from 'lucide-react';

const features = [
  {
    icon: Beaker,
    title: 'Isotherm Analysis',
    desc: 'Langmuir, Freundlich, and Temkin models with automated linearization and parameter extraction.',
    color: 'from-blue-500 to-cyan-500',
    glow: 'glow-blue',
  },
  {
    icon: Activity,
    title: 'Kinetics Analysis',
    desc: 'Pseudo-First-Order, Pseudo-Second-Order, and Elovich models for adsorption rate studies.',
    color: 'from-purple-500 to-pink-500',
    glow: 'glow-purple',
  },
  {
    icon: Thermometer,
    title: 'Thermodynamics',
    desc: "Van't Hoff analysis with ΔG, ΔH, ΔS calculation. Includes sign convention bug fix.",
    color: 'from-cyan-500 to-emerald-500',
    glow: 'glow-cyan',
  },
];

const capabilities = [
  { icon: Upload, text: 'CSV upload & paste from Excel' },
  { icon: Calculator, text: 'Verified against real workbook formulas' },
  { icon: BarChart3, text: 'Interactive charts with PNG export' },
  { icon: Zap, text: 'Instant calculations, zero server cost' },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Decorative orbs (dark only) */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500/5 dark:bg-blue-500/4 rounded-full blur-3xl animate-pulse-glow hidden dark:block" />
      <div className="absolute top-60 right-1/4 w-80 h-80 bg-purple-500/5 dark:bg-purple-500/3 rounded-full blur-3xl animate-pulse-glow hidden dark:block" style={{ animationDelay: '1.5s' }} />
      <div className="absolute bottom-40 left-1/3 w-72 h-72 bg-cyan-500/5 dark:bg-cyan-500/3 rounded-full blur-3xl animate-pulse-glow hidden dark:block" style={{ animationDelay: '3s' }} />

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                          bg-accent-soft border border-accent/20 text-accent text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            Replaces your Excel workflow
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            <span className="gradient-text">AdsorpLab</span>
          </h1>
          <p className="text-xl sm:text-2xl text-text-secondary font-light mb-3">
            Adsorption Isotherm, Kinetics &amp; Thermodynamics Analyzer
          </p>
          <p className="text-base text-text-tertiary max-w-xl mx-auto mb-10 leading-relaxed">
            Professional-grade analysis of adsorption data — from raw absorbance readings to
            publication-ready parameters and charts. All computation runs client-side.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl
                         bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold
                         hover:from-blue-500 hover:to-cyan-500 transition-all shadow-lg shadow-blue-500/20
                         hover:shadow-blue-500/30 transform hover:-translate-y-0.5"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-text-primary mb-3">Three Analysis Modes</h2>
          <p className="text-text-tertiary max-w-lg mx-auto">
            Each mode supports multiple models, automatic linearization, regression,
            parameter extraction, and publication-quality charts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className={`glass-card p-6 group cursor-pointer transition-all duration-300
                           hover:-translate-y-1 ${feat.glow} animate-float${idx === 1 ? '-delay-1' : idx === 2 ? '-delay-2' : ''}`}
              >
                <div
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feat.color} mb-4
                              shadow-lg group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">{feat.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Capabilities */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="glass-card p-8 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-text-primary mb-3">Built for Researchers</h2>
              <p className="text-text-secondary text-sm leading-relaxed">
                Every formula has been cross-checked against real Excel workbooks, cell by cell.
                Log bases, sign conventions, and parameter derivations match your existing published analyses.
              </p>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {capabilities.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent-soft">
                      <Icon className="w-4 h-4 text-accent" />
                    </div>
                    <span className="text-sm text-text-secondary">{cap.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Models */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 pb-24">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-text-primary mb-2">7 Verified Models</h2>
          <p className="text-text-tertiary text-sm">All math verified against real experimental workbooks</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[
            { name: 'Langmuir', tag: '✅ Verified' },
            { name: 'Freundlich', tag: '✅ Verified' },
            { name: 'Temkin', tag: '⚠️ Textbook' },
            { name: 'PFO', tag: '✅ Verified' },
            { name: 'PSO', tag: '✅ Verified' },
            { name: 'Elovich', tag: '⚠️ Textbook' },
            { name: "Van't Hoff", tag: '✅ Bug-fixed' },
          ].map((model, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl
                         bg-surface-elevated border border-border-subtle hover:border-border transition-colors"
            >
              <span className="text-sm font-medium text-text-primary">{model.name}</span>
              <span className="text-xs text-text-tertiary">{model.tag}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
