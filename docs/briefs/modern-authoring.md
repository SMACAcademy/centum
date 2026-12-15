# Modern physics and semiconductors authoring notes (Plan 2D)

These notes describe the platform the authors of XII-11 to XII-14 build on. Read them together with
[author-brief.md](author-brief.md). For the shared conventions see [es-authoring.md](es-authoring.md) and
[em-authoring.md](em-authoring.md).

## Conventions

- **Units.** Every prompt names its units, and eV against J, nm against m and u against kg are always explicit.
  `verify` works in SI.
- **Constants.** Constants come from `fact()`: `h` = 6.63 × 10⁻³⁴ J s, `c` = 3 × 10⁸ m/s, `e` = 1.6 × 10⁻¹⁹ C,
  `me` = 9.1 × 10⁻³¹ kg, `u` = 1.660539 × 10⁻²⁷ kg, `u_MeV` = 931.5, `mp_u` = 1.00727, `mn_u` = 1.008665 and
  `mH_u` = 1.007825. A prompt states each constant it expects the learner to use.
- **Rounding.** With these rounded constants the Bohr ground state works out to −13.52 eV, and 1 u to 934 MeV.
  - A question built on "Eₙ = −13.6/n² eV" or on 931.5 MeV/u **states that value**.
  - Its `verify` uses the matching preset: `BOHR_PRECISE` for Bohr, and the default `MASS_ENERGY_SI` for nuclei.
    Each agrees with the stated value to 1 part in 10³ to 10⁵.
  - A question that gives level energies uses `levelTransition`.
  - A question that states c = 3 × 10⁸ m/s for E = mc² uses `MASS_ENERGY_ROUNDED`.
- **No stand-in values.** Below the threshold there is no stopping potential and no kinetic energy: the answer is
  "no emission". It is never "0 V".

## CBSE depth (each chapter's `chapter.test.ts` pins these)

- **XII-11.**
  - No section differences between NCERT and CBSE.
  - Davisson–Germer is in neither text, so there is no question on it, and the photoelectric lab's `gun` and
    `scatter` layers stay unused.
- **XII-12.**
  - Line spectra are **qualitative only** for CBSE: no CBSE numerical on a series wavelength (Rydberg), and no
    series limits.
  - Level energies and the 10.2 eV and 12.09 eV transition energies are fine.
  - De Broglie's explanation of the second postulate is examinable (2026-27 sample paper Q21 B), so tag it CBSE.
  - The He⁺ and Li²⁺ species and wavenumbers in cm⁻¹ are JEE-only at most.
- **XII-13.**
  - Radioactivity (13.6) and controlled thermonuclear fusion (13.7.3) are NCERT-only: teach them, but give them no
    CBSE checkpoint item.
  - The nucleon-pair potential-energy graph is CBSE (2026 board paper).
  - The semi-empirical curve and β⁺ and γ examples are out of the CBSE scope.
- **XII-14.**
  - Energy bands are **qualitative only**.
  - Zener, LED, photodiode, solar cell, transistor and logic gates are in neither text, so the `zener`, `led`,
    `photo`, `transistor` and `gates` lab layers stay unused, and no question mentions them.
  - The Shockley equation and the depletion-width formula are out of scope.

## `@centum/modern-sim` (independent checks for `verify`)

All values are SI unless a name says otherwise. Bad input throws `RangeError`.

**Photoelectric**
- **Photons:**
  - `photonEnergy({wavelength} | {frequency})`, in J;
  - `photonMomentum(light)`;
  - `photonRate(powerW, light)`, in photons per second;
  - `photonWavelength(energyJ)`.
- **Threshold:** `threshold(workFunctionJ)`, which returns `{frequency, wavelength}`.
- **Conversions:** `toJoules(eV)` and `toElectronVolts(J)`, with e = 1.6 × 10⁻¹⁹ C.
- **Emission:** `photoemission({workFunction, wavelength | frequency})` returns one of two forms:
  - `{emits: true, photonEnergy, maxKineticEnergy, stoppingPotential, maxSpeed, atThreshold}`;
  - `{emits: false, photonEnergy, shortfall}`.
- **Working back from data:**
  - `workFunctionFromStopping({stoppingPotential, wavelength | frequency})`;
  - `fitStoppingLine([{frequency, stoppingPotential}])`, which returns `{slope, h, thresholdFrequency, workFunction}`.
- **Simulation:** `reachesCollector({kineticEnergy, retardingPotential})` is the deceleration simulation the stopping
  potential is found from.

**de Broglie**
- `deBroglieWavelength({momentum} | {mass, speed} | {mass, kineticEnergy})`.
- `accelerateThrough({voltage, mass? = mₑ, charge? = e})` returns `{speed, momentum, kineticEnergy, wavelength, time}`.

**Bohr.** Every function takes `constants?`, defaulting to `BOHR_FACTS`; the other preset is `BOHR_PRECISE`.
- `bohrOrbit({n, Z? = 1})` returns `{radius, speed, kineticEnergy, potentialEnergy, energy, angularMomentum, period,
  orbitalFrequency, deBroglieWavelength, wavesPerOrbit}`.
- `bohrTransition({from, to, Z?})` returns `{energy, emitted, wavelength, frequency}`.
- `levelTransition({from: J, to: J})` gives the same result from level energies a question states.
- `ionisationEnergy({n?, Z?})` and `transitionsFrom(n)`.

**Nuclei.** Every function takes `constants?`, defaulting to `MASS_ENERGY_SI`.
- `massToEnergy(kg)` returns `{joules, MeV}`.
- `bindingEnergy({Z, A, mass, masses?: 'atomic' | 'nuclear'})` returns `{massDefect (u), massDefectKg, energy,
  energyMeV, perNucleonMeV}`. Atomic masses use m_H.
- `reactionQ({reactants, products: {Z, A, mass}[]})` returns `{massDifference, Q, QMeV, exothermic}`. It throws if
  charge or nucleon number is not conserved.
- `nuclearRadius({A, R0? = 1.2e-15})` and `nuclearDensity({A, mass?, R0?})`.
- Radioactive decay has no route: there is no CBSE item on it.

**Diodes**
- **Models:** `DiodeModel {knee? = 0 V, resistance? = 0 Ω}`.
- **Circuits:**
  - `diodeSeries({emf, resistance, diode?, forward? = true})` returns `{state, current, diodeVoltage,
    resistorVoltage}`.
  - `diodeCircuit({elements, diodes})` solves a circuit by case analysis, for up to 8 diodes.
- **Rectifiers:** `rectifier({kind: 'half-wave' | 'centre-tap' | 'bridge', peak, frequency? = 50, load?, diode?,
  reversed?})` returns `{samples, peakOutput, averageOutput, rmsOutput, pulsesPerCycle, outputFrequency,
  positiveHalf, negativeHalf, polarity}`.
  - For centre-tap, `peak` is each half-secondary's amplitude.
  - Diode ids:
    - half-wave: D1;
    - centre-tap: D1 conducts on the positive half and D2 on the negative half;
    - bridge: D1 and D4 on the positive half, D2 and D3 on the negative half.

## Figures

A figure prints only its labels. Params set positions and are never printed. Figures have no tick numbers. The
harness's `figure-reveals-answer` rule fails any label or summary that gives the answer away. The full reference is in
`LEVEL_SCENES` and `CURVE_SCENES` in `packages/content-schema/src/types.ts`.

A long answer that asks for a sketch can carry it on its model point (`model: [{ text, marks, figure }]`). It shows
only once the model answer is revealed, never with the prompt. Every curve and levels scene must be used by some
registered chapter (`content/src/scenes.test.ts`).

### `LevelsFigure` (`type: 'levels'`)
- **Shared labels:** `n1`–`n6` name the levels (on the left), and `E1`–`E6` give their energies (on the right).
- **Arrows** `t1`–`t4` are drawn only when labelled. Each runs from `tKfrom` to `tKto`; 0 means ∞.
- **Scene `hydrogen`:** params `levels` (2–6) and `inf` (a dashed n = ∞ line). Extra labels `ninf` and `Einf`.
- **Scene `custom`:** params `y1`–`y6` set the level positions only.

### `CurveFigure` (`type: 'curve'`)
Shared labels: `x`, `y` and `O`.

| Scene | Params | Labels |
|---|---|---|
| `stopping-frequency` | `nu0`, `slope`, `nu0b` (a second, parallel line), `xMax` | `nu0`, `nu0b`, `curve1`, `curve2`, `slope` (a triangle), `intercept` (a dashed line to −φ₀/e) |
| `photocurrent-intensity` | `V0`, `Isat1`, `Isat2`, `Vmax` | `V0`, `Isat1`, `Isat2`, `curve1`, `curve2`; the curves share one V₀ |
| `photocurrent-frequency` | `V01`, `V02`, `Isat`, `Vmax` | `V01`, `V02`, `Isat`, `curve1`, `curve2`; the curves share one saturation current |
| `binding-energy` | `xMax`, `A1`, `A2`; the curve peaks at A = 56 | `peak`, `p1`, `p2`, `fusion`, `fission` |
| `nuclear-potential` | `r0` = 0.8, `depth`, `xMax` | `r0`, `depth`, `repulsive`, `attractive` |
| `diode-iv` | `Vk`, `Vmax`, `Imax`, `V1`, `V2` | `Vk`, `Is`, `forward`, `reverse`, `p1`, `p2`; no breakdown is drawn |

Example:

```json
{"type":"curve","scene":"stopping-frequency","params":{"nu0":5,"nu0b":7},"labels":{"x":"ν (10¹⁴ Hz)","y":"V₀ (V)","nu0":"ν₀","curve1":"metal A","curve2":"metal B"},"ariaSummary":"Stopping potential against frequency for two metals: parallel lines."}
```

### Circuit scenes (`CircuitFigure`)
- `diode-forward` and `diode-reverse`: labels `E`, `D`, `R`, `I` and `VD`.
- `half-wave`: labels `Vin`, `D`, `RL`, `Vout`, `X`, `Y` and `I`. Param `reversed` (0 or 1).
- `full-wave`: the centre-tap form the reprint draws. Labels `Vin`, `A`, `B`, `CT`, `D1`, `D2`, `RL`, `Vout`, `X`, `Y`
  and `I`. Param `reversed`.
- In both rectifiers, X is the positive output terminal unless `reversed` is 1.

## Labs (ported from Lumen at 2fe2ebc)

Readouts carry stand-in flags. Every readout a flag can mark needs an `unavailable` rule in the lab spec, and an
Explain card must not show while its flag is set.

### `photoelectric` (XII-11)
- **Params:** `metal` is one of `cs`, `k`, `na`, `ca`, `cu` or `pt`.
- **State:** `wavelength` 150–750 nm (tied to `frequency`), `power` 0–2 mW, `collector` −8 to 4 V.
- **Outputs:**
  - photon and threshold: `workFunction` (eV), `photonEnergy` (eV), `thresholdFrequency`, `thresholdWavelength`;
  - emission: `kMax` (eV), `stoppingPotential` (V), `vMax`, `photonFlux`;
  - current: `saturationCurrent` and `current` (µA), `collected`;
  - the V₀–ν line: `hOverE`.
- **Flags:**
  - `emits = 0`: `kMax`, `stoppingPotential` and `vMax` have no value.
  - `noElectrons = 1`: `collected` has no value.
  - `hasPeak = 0` belongs to the unused Davisson–Germer view.
- **Layers:** use `cell`, `electrons`, `iv`, `vnu`, `beam` and `spectrum`. Do not use `gun` or `scatter`.

### `hydrogen` (XII-12, the Bohr atom)
- **Params:** `species`; use `H` only for CBSE.
- **State:** `upper` 2–6 and `lower` 1–5.
- **Outputs:**
  - levels and the photon: `energyUpper`, `energyLower`, `photonEnergy`, `wavelength`, `frequency`, `series`,
    `region`, `visible`;
  - the orbit: `radiusUpper`, `radiusLower`, `radiusRatio`, `speedLower`;
  - ionisation: `ionisationEnergy`.
- **Precision:** the model's levels are the reprint's Eₙ = −13.6Z²/n² eV (`GROUND_STATE_EV`; rulings-2-phy12-12 R2-06).
  Set the energy readouts to three significant figures, and give the renderer the same in `visualization.options`
  (`figures`, 3 by default), so both read −13.6, −3.40 and −1.51 eV as the reprint prints them.
- **Series limit:** the spectrum strip marks the series limit unless `visualization.options.seriesLimit` is `false`. A
  CBSE lab sets it to `false` (series limits are Entrance only; R2-07).
- **CBSE use:** wavelength and series readouts may be shown as qualitative observations ("Balmer lines are visible")
  but are never checked as CBSE numericals.
- **Layers:** `levels`, `series`, `transition`, `atom`, `spectrum` and `labels`.

### `nucleus` (XII-13)
- **Params:** `nuclide` (by mass number: 1, 2, 3, 4, 7, 12, 16, 40, 56, 92, 141, 208, 235 or 238) and `reaction`
  (`fission`, `dt` or `sun`).
- **Outputs:**
  - the nucleus: `protons`, `neutrons`, `radius` (fm), `density`, `massDefect` (u), `bindingEnergy` (MeV),
    `bindingPerNucleon`;
  - the curve: `curveA`, `curvePerNucleon`;
  - reactions: `q`, `qPerNucleon`.
- **Flags:** `curveRough = 1` below A = 10, where `curvePerNucleon` has no value.
- **Layers:** use `nucleus`, `size`, `defect`, `curve`, `reactions` and `labels`. `grid`, `law` and `emission`
  (decay), and `chain`, are NCERT-only or beyond it: no CBSE activity uses them.

### `semiconductor` (XII-14)
- **Params:** `solid`, `material`, `dopant`, `device`, and `rectifier` (`half` or `full`).
- **State:** `ppm`, `bias` −10 to 0.8 V, `peak`.
- **Flags:** `bandsOverlap`, `fewCarriers`, `barrierGone` and `overload`. The others belong to unused layers.
- **Layers:** use `bands`, `lattice`, `junction`, `curve`, `rectifier` and `labels` only.
