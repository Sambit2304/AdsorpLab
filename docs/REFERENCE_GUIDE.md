# Adsorption Models Reference Guide

This reference guide documents the mathematical formulations, equations, parameter definitions, and graphical representations used across **AdsorpLab**.

---

## 1. Common Parameter Notations

| Notation | Parameter Description | Standard Unit |
| :--- | :--- | :--- |
| **$C_0$** | Initial adsorbate concentration | $\text{mg/L}$ |
| **$C_t$** | Adsorbate concentration at time $t$ | $\text{mg/L}$ |
| **$C_e$** | Equilibrium adsorbate concentration | $\text{mg/L}$ |
| **$q_t$** | Adsorption capacity at time $t$ | $\text{mg/g}$ |
| **$q_e$** | Equilibrium adsorption capacity | $\text{mg/g}$ |
| **$V$** | Volume of solution | $\text{L}$ |
| **$m$** | Mass of adsorbent | $\text{g}$ |
| **$t$** | Contact time | $\text{min}$ |
| **$T$** | Absolute temperature | $\text{K}$ |
| **$R$** | Universal gas constant ($8.314\text{ J mol}^{-1}\text{ K}^{-1}$) | $\text{J mol}^{-1}\text{ K}^{-1}$ |
| **$K_c$** | Thermodynamic equilibrium constant | dimensionless |
| **$q_{\max}$** | Maximum monolayer adsorption capacity | $\text{mg/g}$ |
| **$K_L$** | Langmuir affinity constant | $\text{L/mg}$ |
| **$R_L$** | Langmuir separation factor | dimensionless |
| **$K_F$** | Freundlich capacity constant | $(\text{mg/g})(\text{L/mg})^{1/n}$ |
| **$n$** | Freundlich adsorption intensity parameter | dimensionless |
| **$K_T$** | Temkin isotherm equilibrium binding constant | $\text{L/g}$ |
| **$B$** | Temkin constant related to heat of sorption ($RT/b$) | $\text{J/mol}$ |
| **$b$** | Temkin constant | $\text{J/mol}$ |
| **$k_1$** | Pseudo-first-order rate constant | $\text{min}^{-1}$ |
| **$k_2$** | Pseudo-second-order rate constant | $\text{g mg}^{-1}\text{ min}^{-1}$ |
| **$h$** | Initial adsorption rate ($k_2 \cdot q_e^2$) | $\text{mg g}^{-1}\text{ min}^{-1}$ |
| **$\alpha$** | Elovich initial adsorption rate | $\text{mg g}^{-1}\text{ min}^{-1}$ |
| **$\beta$** | Elovich desorption constant | $\text{g/mg}$ |
| **$\Delta G^\circ$** | Standard Gibbs free energy change | $\text{kJ/mol}$ |
| **$\Delta H^\circ$** | Standard enthalpy change | $\text{kJ/mol}$ |
| **$\Delta S^\circ$** | Standard entropy change | $\text{J mol}^{-1}\text{ K}^{-1}$ |

---

## 2. Adsorption Isotherm Models

### 2.1 Langmuir Isotherm
Assumes monolayer adsorption onto a homogeneous surface with identical, energetically equivalent sites and no lateral interaction between adsorbed molecules.

- **Fundamental Equation:**
  $$q_e = \frac{C_0 - C_e}{m} \cdot V$$

- **Linearized Form:**
  $$\frac{C_e}{q_e} = \frac{1}{K_L \cdot q_{\max}} + \frac{C_e}{q_{\max}}$$

- **Plot:** $C_e$ ($x$-axis) vs $\frac{C_e}{q_e}$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = \frac{1}{q_{\max}} \implies q_{\max} = \frac{1}{\text{Slope}}$
  - $\text{Intercept} = \frac{1}{K_L \cdot q_{\max}} \implies K_L = \frac{\text{Slope}}{\text{Intercept}}$
  - Separation Factor: $R_L = \frac{1}{1 + K_L \cdot C_0}$
    - $R_L > 1$: Unfavorable
    - $R_L = 1$: Linear
    - $0 < R_L < 1$: Favorable
    - $R_L = 0$: Irreversible

### 2.2 Freundlich Isotherm
An empirical model for multilayer adsorption on heterogeneous surfaces with sites of non-uniform affinities.

- **Linearized Form:**
  $$\log(q_e) = \log(K_F) + \frac{1}{n}\log(C_e)$$

- **Plot:** $\log(C_e)$ ($x$-axis) vs $\log(q_e)$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = \frac{1}{n} \implies n = \frac{1}{\text{Slope}}$ ($1 < n < 10$ indicates favorable adsorption)
  - $\text{Intercept} = \log(K_F) \implies K_F = 10^{\text{Intercept}}$

### 2.3 Temkin Isotherm
Accounts for adsorbent-adsorbate interactions by assuming the heat of adsorption decreases linearly rather than logarithmically with coverage.

- **Linearized Form:**
  $$q_e = B \ln(K_T) + B \ln(C_e), \quad B = \frac{RT}{b}$$

- **Plot:** $\ln(C_e)$ ($x$-axis) vs $q_e$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = B$
  - $\text{Intercept} = B \ln(K_T) \implies K_T = \exp\left(\frac{\text{Intercept}}{B}\right)$
  - $b = \frac{RT}{B}$

---

## 3. Adsorption Kinetics Models

### 3.1 Pseudo-First-Order (Lagergren)
Assumes the rate of occupation of adsorption sites is proportional to the number of unoccupied sites.

- **Calculation:** $q_t = \frac{(C_0 - C_t)V}{m}$
- **Linearized Form:**
  $$\log(q_e - q_t) = \log(q_e) - \frac{k_1}{2.303}t$$

- **Plot:** $t$ ($x$-axis) vs $\log(q_e - q_t)$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = -\frac{k_1}{2.303} \implies k_1 = -2.303 \times \text{Slope}$
  - $\text{Intercept} = \log(q_e) \implies q_e = 10^{\text{Intercept}}$

### 3.2 Pseudo-Second-Order (Ho & McKay)
Assumes the rate-determining step is chemisorption involving valence forces through sharing or exchange of electrons between adsorbent and adsorbate.

- **Calculation:** $q_t = \frac{(C_0 - C_t)V}{m}$
- **Linearized Form:**
  $$\frac{t}{q_t} = \frac{1}{k_2 \cdot q_e^2} + \frac{t}{q_e}$$

- **Plot:** $t$ ($x$-axis) vs $\frac{t}{q_t}$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = \frac{1}{q_e} \implies q_e = \frac{1}{\text{Slope}}$
  - $\text{Intercept} = \frac{1}{k_2 \cdot q_e^2} \implies k_2 = \frac{1}{\text{Intercept} \times q_e^2}$
  - Initial Sorption Rate: $h = k_2 \cdot q_e^2 = \frac{1}{\text{Intercept}}$

### 3.3 Elovich Kinetic Model
Suitable for systems with heterogeneous surfaces and activated chemisorption.

- **Linearized Form:**
  $$q_t = \frac{1}{\beta}\ln(\alpha\beta) + \frac{1}{\beta}\ln(t)$$

- **Plot:** $\ln(t)$ ($x$-axis) vs $q_t$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = \frac{1}{\beta} \implies \beta = \frac{1}{\text{Slope}}$
  - $\text{Intercept} = \frac{1}{\beta}\ln(\alpha\beta) \implies \alpha = \frac{\exp(\text{Intercept} \times \beta)}{\beta}$

---

## 4. Thermodynamics Analysis (Van 't Hoff)

Evaluates the spontaneity, heat exchange, and degree of randomness during the adsorption process across varying temperatures.

- **Equilibrium Constant:**
  $$K_c = \frac{q_e}{C_e} \quad \text{or} \quad K_c = \frac{C_a}{C_e}$$

- **Van 't Hoff Linear Equation:**
  $$\ln(K_c) = -\frac{\Delta H^\circ}{RT} + \frac{\Delta S^\circ}{R}$$

- **Standard Gibbs Free Energy:**
  $$\Delta G^\circ = -RT \ln(K_c) = \Delta H^\circ - T\Delta S^\circ$$

- **Plot:** $\frac{1}{T}$ ($\text{K}^{-1}$, $x$-axis) vs $\ln(K_c)$ ($y$-axis)
- **Extracted Parameters:**
  - $\text{Slope} = -\frac{\Delta H^\circ}{R} \implies \Delta H^\circ = -\text{Slope} \times R$
  - $\text{Intercept} = \frac{\Delta S^\circ}{R} \implies \Delta S^\circ = \text{Intercept} \times R$
  - Thermodynamic Interpretations:
    - $\Delta G^\circ < 0$: Spontaneous process
    - $\Delta H^\circ > 0$: Endothermic sorption
    - $\Delta H^\circ < 0$: Exothermic sorption
    - $\Delta S^\circ > 0$: Increased randomness at the solid-solution interface
