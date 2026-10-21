# AdsorpLab 🧪⚗️

> **Next-Generation Computational Suite for Adsorption Science**  
> Fast, interactive, and rigorous analysis for adsorption isotherms, reaction kinetics, and thermodynamics.

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

---

## 🌟 Overview

**AdsorpLab** is a modern scientific web application tailored for chemical engineers, environmental scientists, materials researchers, and students. It eliminates tedious manual spreadsheet calculations by automating the linearization, parameter regression, error analysis, and visualization of adsorption phenomena.

With support for instant CSV imports, spreadsheet copy-paste, sample datasets, and high-resolution chart exports, AdsorpLab accelerates scientific workflows from raw experimental data to publication-ready plots.

---

## 🔬 Supported Mathematical Models

### 1. Adsorption Isotherms
- **Langmuir Isotherm**: Monolayer adsorption onto energetically uniform surfaces.
  - Extracts maximum monolayer adsorption capacity ($q_{\max}$) and Langmuir affinity constant ($K_L$).
  - Calculates separation factor ($R_L$) across initial concentrations to classify adsorption favorability.
- **Freundlich Isotherm**: Multilayer adsorption on heterogeneous surfaces.
  - Extracts capacity factor ($K_F$) and adsorption intensity parameter ($n$).
- **Temkin Isotherm**: Accounts for indirect adsorbate-adsorbent interactions and linear decrease in adsorption heat.
  - Extracts binding constant ($K_T$) and heat parameter ($B$, $b$).

### 2. Adsorption Kinetics
- **Pseudo-First-Order (Lagergren)**: Solid-liquid adsorption rate controlled by available site occupancy.
  - Computes rate constant ($k_1$) and equilibrium capacity ($q_e$).
- **Pseudo-Second-Order (Ho & McKay)**: Chemisorption rate-limiting mechanism.
  - Computes rate constant ($k_2$), initial adsorption rate ($h$), and predicted $q_e$.
- **Elovich Kinetic Model**: Suitable for highly heterogeneous surfaces and activated chemisorption.
  - Calculates initial sorption rate ($\alpha$) and desorption constant ($\beta$).

### 3. Thermodynamics (Van 't Hoff)
- Evaluates thermodynamic parameters from temperature-dependent equilibrium data:
  - Standard Gibbs Free Energy Change ($\Delta G^\circ$)
  - Standard Enthalpy Change ($\Delta H^\circ$)
  - Standard Entropy Change ($\Delta S^\circ$)
  - Equilibrium constant ($K_c$) determination and temperature inversion ($1/T$ vs $\ln K_c$)

*Detailed mathematical formulations and step-by-step parameter extraction equations can be found in the [Reference Guide](docs/REFERENCE_GUIDE.md).*

---

## ✨ Features

- ⚡ **Real-Time Linear Regression**: Automatically performs least-squares regression, extracts slopes, intercepts, and correlation coefficients ($R^2$).
- 📊 **Interactive Data Visualizations**: Dynamic scatter and regression plots powered by Recharts with dark/light theme awareness and PNG export capabilities.
- 📋 **Flexible Data Ingestion**:
  - Direct CSV file upload
  - Direct copy-paste parser (compatible with Excel, Google Sheets, OriginLab)
  - One-click realistic sample datasets for instant demonstration
- 🌓 **Adaptive Theme System**: High-contrast scientific dark mode and clean publication-ready light mode with zero flicker.
- 📱 **Responsive & Clean UI**: Built with modern CSS grid/flex layouts, glassmorphism cards, and Lucide scientific iconography.

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v20 or higher recommended).

```bash
node -v
npm -v
```

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Sambit2304/AdsorpLab.git
   cd AdsorpLab
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to start analyzing adsorption data.

---

## 🛠️ Project Structure

```text
AdsorpLab/
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI (lint & build checks)
├── docs/
│   └── REFERENCE_GUIDE.md     # Equations, constants, and math derivations
├── public/                    # Static assets & icons
├── src/
│   ├── app/
│   │   ├── dashboard/         # Main workspace dashboard
│   │   ├── isotherm/          # Isotherm modeling page
│   │   ├── kinetics/          # Kinetics modeling page
│   │   ├── thermodynamics/    # Thermodynamics analysis page
│   │   ├── layout.tsx         # App layout with ThemeProvider & navigation
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css        # Global CSS variables & styling tokens
│   ├── calculations/
│   │   └── regression.ts      # Linear regression & statistical utilities
│   ├── components/
│   │   ├── Chart.tsx          # Dynamic Recharts scatter & line component
│   │   ├── DataTable.tsx      # Editable table, CSV upload & paste handler
│   │   ├── Navbar.tsx         # Global navigation bar
│   │   └── ThemeProvider.tsx  # SSR-safe reactive theme provider
│   ├── hooks/
│   │   └── useModelCalc.ts    # Model execution & state hook
│   ├── models/
│   │   ├── isotherm/          # Langmuir, Freundlich, Temkin definitions
│   │   ├── kinetics/          # PFO, PSO, Elovich definitions
│   │   ├── thermo/            # Van 't Hoff definition
│   │   ├── types.ts           # Model schemas & interfaces
│   │   └── index.ts           # Central registry of all models
│   └── utils/
│       ├── csvParser.ts       # CSV reader and validator
│       └── pasteParser.ts     # Tabular clipboard parser
├── .gitignore                 # Excludes build outputs, caches & secrets
├── LICENSE                    # MIT License
├── package.json               # Scripts & dependencies
└── tsconfig.json              # TypeScript configuration
```

---

## 🧪 Quality & Testing

Run linting and production build checks locally:

```bash
# Check code formatting & TypeScript safety
npm run lint

# Verify production compilation
npm run build
```

---

## 🚢 Deployment

AdsorpLab can be deployed seamlessly to [Vercel](https://vercel.com/):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Sambit2304/AdsorpLab)

Or build and run as a standalone Node server:

```bash
npm run build
npm run start
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 👤 Author

Developed by **Sambit**  
GitHub: [@Sambit2304](https://github.com/Sambit2304)
