# Beer Fermentation Temperature Planner

**Ambient-air fermentation control for homebrewers.** A physics-based thermal model that tells you what chamber air temperature to set — and when to change it — so your beer stays at the target fermentation temperature without a wort probe.

![Input Form](docs/screenshots/screenshot-input.png)

## The Problem

Most homebrewers control fermentation temperature in one of two ways:

1. **Wort probe + controller** — a thermocouple taped to the fermenter drives a heater/cooler. This works but creates overshoot: the controller cools to target, fermentation heat pushes the wort above it, the controller overcorrects, and the wort oscillates around the setpoint.

2. **Set and forget** — pick a chamber temp and hope for the best. This ignores the fact that active fermentation generates significant heat (5–10°F above ambient in a typical ale), so the beer ferments hotter than intended.

This tool takes a third approach: **calculate the thermal offset** between ambient air and wort for each phase of fermentation, then tell the brewer exactly what air temperature to hold. No probe, no overshoot — just steady-state physics.

## How It Works

![Results View](docs/screenshots/screenshot-results.png)

### The Core Equation

The model calculates a steady-state temperature difference between wort and ambient air:

```
ΔT = Q / CS
T_ambient = T_beer_target − ΔT
```

Where:
- **ΔT** — temperature offset (°F) between wort and surrounding air
- **Q** — heat generation rate from fermentation (Watts)
- **CS** — cooling strength of the fermenter (W/°F)

### Step 1: Sugar Consumed

Original and final gravity are converted to degrees Plato using the standard polynomial:

```
°P = −676.0 + 1286.4 × SG − 800.4 × SG² + 190.7 × SG³
```

Extract consumed (grams per liter):

```
sugar_consumed (g/L) = (OE/100 × OG × 1000) − (AE/100 × FG × 1000)
```

Total sugar consumed = sugar_consumed × volume in liters.

### Step 2: Fermentation Heat

Glucose fermentation is exothermic:

```
C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ + heat
```

The heat released per gram of sugar:
- Glucose: ~628 J/g (113 kJ/mol ÷ 180 g/mol)
- Maltose: ~661 J/g (226 kJ/mol ÷ 342 g/mol)
- **Default used: 600 J/g** (conservative average for mixed wort sugars)

Total fermentation heat (Joules) = sugar_grams × 600.

### Step 3: Phase Heat Rate

Fermentation isn't constant — it follows a curve. The model distributes total sugar consumption across phases:

| Phase | Sugar Fraction | Default Duration (Ale) |
|-------|---------------|----------------------|
| Lag | 2% | 12 hours |
| Active — Ramp | 13% (20% of 65%) | 24 hours |
| Active — Peak | 32.5% (50% of 65%) | 24 hours |
| Active — Tail | 19.5% (30% of 65%) | 24 hours |
| Deceleration | 25% | 48 hours |
| Conditioning | 8% | 48 hours |

The key insight is splitting "active fermentation" into **ramp / peak / tail** sub-phases. Without this, the model spreads 65% of sugar evenly over 72 hours and underestimates peak heat by 2–3×. Real fermentation concentrates ~50% of active-phase sugar into the peak 24 hours.

Heat rate for each phase:

```
Q (Watts) = total_heat_J × phase_fraction × peak_factor / (phase_hours × 3600)
```

**Peak factor** scales heat output by yeast vigor:
- Standard ales: 1.0
- Belgians: 1.1–1.2 (vigorous fermenters)
- Lagers: 0.7 (slow, steady)
- Kveik: 1.4 (extremely aggressive)

### Step 4: Vessel Cooling Strength

How fast the fermenter sheds heat, modeled as 1D heat transfer through a cylinder wall plus air convection:

```
U = 1 / (1/h_air + wall_thickness / k_material)
```

Where:
- **h_air** — air-side convection coefficient (W/m²·K), ranges from 3.5 (still air) to 80 (glycol jacket)
- **k_material** — wall thermal conductivity (W/m·K): HDPE 0.49, glass 1.05, stainless 16.0
- **wall_thickness** — in meters

Surface area is estimated from vessel volume assuming a cylinder with height = 1.5 × diameter, or entered manually (diameter and height in inches).

Cooling strength:

```
CS (W/°F) = U × surface_area / 1.8
```

The `/1.8` converts from W/K to W/°F.

### Step 5: Ambient Target

For each phase:

```
ΔT = Q / CS
T_ambient = T_beer_target − ΔT
```

The starting wort temperature at pitch equals the lag-phase ambient target. As metabolic heat begins during lag, the wort naturally rises to the optimal fermentation temperature.

## Typical Results

For a **5 gallon, 1.055 OG ale** with US-05 yeast in an HDPE bucket (still air):

| Phase | Beer Target | Heat Rise | Set Ambient To |
|-------|-----------|-----------|---------------|
| Lag | 66°F | +0.4°F | 65.6°F |
| Active — Ramp | 66°F | +2.3°F | 63.7°F |
| Active — Peak | 66°F | +5.7°F | 60.3°F |
| Active — Tail | 66°F | +3.4°F | 62.6°F |
| Deceleration | 68°F | +1.1°F | 66.9°F |
| Conditioning | 69°F | +0.4°F | 68.6°F |

A high-gravity 1.080 batch pushes peak offset to ~8°F. Adding a fan (chamber with fan) drops peak offset to ~1.5°F.

## Features

- **14 yeast strains** with manufacturer data (temp range, attenuation, fermentation vigor)
- **Auto-calculated FG** from OG and yeast attenuation
- **5 vessel materials** with real thermal conductivity values
- **5 airflow conditions** from still air to glycol jacketing
- **Vessel dimension override** — enter actual diameter/height in inches
- **Everything overridable** — optimal temp, peak factor, heat per gram, cooling strength, phase fractions, phase durations, sub-phase distribution
- **Print schedule** — day-by-day ambient temperature reference for taping to your chamber
- **Context help popups** — explains each override parameter
- **Gallon/liter toggle** for both wort volume and vessel capacity

## Usage

1. **Enter batch parameters** — OG, FG (auto-calculated or manual), wort volume, yeast strain
2. **Configure your fermenter** — wall material, thickness, vessel capacity, airflow method
3. **Click "Calculate Fermentation Plan"**
4. **Read the pitch temperature** — cool your wort to this temp before pitching
5. **Follow the ambient schedule** — set your chamber to the indicated temperature for each phase
6. **Print the schedule** — tape it to your fermentation chamber for quick reference

### Advanced Tuning

Expand "Phase Tuning (Advanced)" to adjust:
- Sugar fraction per phase (how much heat each phase generates)
- Active sub-phase distribution (ramp/peak/tail percentages)
- Phase durations
- Temperature bumps for deceleration and conditioning

## Assumptions & Limitations

- **Steady-state model.** Real fermentation ramps over hours. Wort temperature will lag 6–12 hours behind ambient changes, especially at the start of active fermentation.
- **Cylinder geometry.** Surface area is approximated from volume. Wide buckets have more surface area per volume than tall carboys. Override dimensions for accuracy.
- **Airflow dominates.** The air-side convection resistance is typically 5–10× larger than the wall resistance. Upgrading from still air to a fan matters more than switching vessel materials.
- **No evaporative cooling.** The model assumes a sealed vessel. A wet towel wrap or swamp cooler adds cooling not captured here.
- **Last-write-wins for concurrent phases.** Each phase is independent; the model doesn't simulate continuous heat transfer dynamics.

## Installation

### Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/ferm-temp-planner.git
cd ferm-temp-planner
nvm install --lts
nvm use --lts
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
npm run preview   # preview the build locally
```

The `dist/` folder contains the static build you can deploy anywhere (Netlify, Vercel, GitHub Pages, etc.).

### Project Structure

```
ferm-temp-planner/
├── README.md
├── LICENSE
├── package.json
├── vite.config.js
├── index.html
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Main UI + state management
│   ├── physics.js            # Thermal model (Plato, U×A, heat rates)
│   ├── timeline.js           # Phase builder (lag → ramp → peak → tail → decel → cond)
│   ├── print.js              # Print schedule HTML generator
│   └── components/
│       ├── index.js           # Barrel export
│       ├── Section.jsx        # Collapsible section
│       ├── Inputs.jsx         # Field, Sel, Toggle
│       ├── Stat.jsx           # Stat display box
│       ├── PhaseCard.jsx      # Phase timeline card
│       ├── HelpPopup.jsx      # Context help tooltip
│       └── PrintPreview.jsx   # Print overlay with iframe
├── data/
│   ├── yeast-profiles.json   # 14 strains with temp range, attenuation, peak factor
│   ├── materials.json        # Wall conductivity (k) and default thickness
│   └── airflow.json          # Convection coefficients (h_air)
└── docs/
    └── screenshots/
        ├── screenshot-input.png
        └── screenshot-results.png
```

## License

MIT
