# Chapter map: Physics Class XII, chapter 14, Semiconductor Electronics: Materials, Devices and Simple Circuits (`phy12-14`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 14, the research notes (§3.1 row 14) and plan 2D (Global Constraints, Task 4):
- the CBSE 2026-27 lines are energy bands (qualitative only), intrinsic and extrinsic semiconductors, the p-n
  junction, the diode's I–V characteristics in forward and reverse bias, and the diode as a rectifier;
- the reprint's sections 14.1 to 14.7 match them: classification and bands (14.2), intrinsic (14.3) and extrinsic
  (14.4) semiconductors, the p-n junction (14.5), the diode under bias (14.6) and the rectifier with its filter
  (14.7);
- no other device is in the syllabus, so the chapter has nothing on any of them, in the lessons, the questions or
  the lab; the lab's other device views, controls and readouts stay unused (plan 2D supersedes content-plan §3.2,
  which listed them as Entrance extras);
- energy bands are **qualitative only**: no generator or calculation item is on them;
- neither the diode current equation nor a depletion-width formula appears anywhere;
- the average (dc) output of a rectifier (V_m/π half-wave, 2V_m/π full-wave) and the peak inverse voltage of the
  centre-tap rectifier (2V_m, the whole secondary) are not in the reprint; they are an **Entrance extra** (JEE Main;
  JEE Advanced has no semiconductor devices);
- the half-wave breakdown-rating condition is **CBSE**: the reprint's rectifier section states that the diode's
  reverse breakdown voltage must exceed the secondary's peak, which the blocking diode faces (template
  `breakdown-rating`, concept `half-wave`, board stage; rulings-2-phy12-14 R2-06).

Choices the chapter makes:
- **Diode models.** Every question states its model: an ideal diode (no voltage when it conducts, no current when
  reverse biased), or a constant forward voltage once it conducts (about 0.7 V for silicon, 0.2 V for germanium, the
  reprint's cut-in values) and no reverse current. DC diode circuits are solved by deciding which diodes conduct and
  then using Kirchhoff's rules. Circuits with one loop (one diode, two in series, or two side by side of which one
  conducts) are CBSE, as the application of bias and the I–V line; two conducting diodes in parallel branches are an
  Entrance extra (JEE, NEET) (rulings-2-phy12-14 R2-01).
- **The full-wave rectifier** is the centre-tap circuit the reprint draws. The four-diode circuit, which the reprint
  only mentions, is not asked.
- **No 50 Hz rectifier question.** Frequency items use other input frequencies.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `classification` | Metals, semiconductors and insulators | XII-3 `ohm-resistivity`, `temperature` | all | full | 14.1, 14.2 | 1–2 |
| `energy-bands` | Energy bands in conductors, semiconductors and insulators | `classification` | all | qualitative | 14.2 | 1–3 |
| `intrinsic` | Intrinsic semiconductors: electrons and holes | `energy-bands`, XII-3 `drift` | all | full | 14.3 | 1–2 |
| `extrinsic` | n-type and p-type; nₑnₕ = nᵢ² | `intrinsic` | all | full | 14.4 | 1–3 |
| `pn-junction` | Depletion layer and barrier potential | `extrinsic`, XII-2 `potential` | all | full | 14.5 | 2–5 |
| `diode-bias` | Forward and reverse bias | `pn-junction` | all | full | 14.6, 14.6.1, 14.6.2 | 1–3 |
| `diode-iv` | I–V characteristics, cut-in voltage, dynamic resistance | `diode-bias`, XII-3 `ohm-limits` | all | full | 14.6 | 2–3 |
| `diode-circuits` | Diodes in DC circuits | `diode-iv`, XII-3 `kirchhoff` | all | full | 14.6 | 1–3 |
| `half-wave` | The half-wave rectifier | `diode-bias`, XII-7 `alternating`, `transformer` | all | full | 14.7 | 2–3 |
| `full-wave` | The centre-tap full-wave rectifier | `half-wave` | all | full | 14.7 | 3–5 |
| `filter` | The capacitor filter | `full-wave`, XII-2 `capacitance` | all | qualitative | 14.7 | 1–2 |
| `rectifier-values` | Average output and centre-tap peak inverse voltage (Entrance) | `half-wave`, `full-wave` | jee-main | full | none | — |

**Misconceptions to target:**
- semiconductors' resistance rises on warming, as a metal's does; only Si and Ge are semiconductors;
- a metal has a gap; any solid with a gap is a semiconductor; an insulator has no electrons;
- holes drift with the electrons; an intrinsic crystal has more electrons than holes; pure Si conducts at 0 K;
- n-type is negatively charged (p-type positively); donors and acceptors swapped; doping raises the minority
  carriers; nₑ + nₕ = 2nᵢ for a doped crystal;
- the depletion layer holds free carriers; its field points from p to n; nothing crosses an unbiased junction;
- reverse bias thins the depletion layer; the reverse current grows with the reverse voltage;
- dynamic resistance from V/I at one point; a milliammeter for the reverse characteristic;
- 0.7 V taken off an ideal diode; a blocking diode has no voltage across it; one forward voltage for diodes in
  series;
- half-wave output at twice the input frequency; full-wave at the input frequency; both centre-tap diodes conducting
  at once; the load current reversing each half-cycle; each centre-tap diode driven by the whole secondary;
- the filter capacitor in series with the load; a smaller capacitor smooths better;
- (Entrance) the average of a half-sine is half its peak; the centre-tap PIV is half the secondary.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| ρ: metals 10⁻²–10⁻⁸, semiconductors 10⁻⁵–10⁶, insulators 10¹¹–10¹⁹ Ω m | resistivity | room temperature | carrier numbers differ enormously |
| Gap: none (metal), below 3 eV (semiconductor), above 3 eV (insulator) | Si 1.1 eV, Ge 0.7 eV, C 5.4 eV | qualitative only | thermal energy lifts electrons across a small gap only |
| $n_e = n_h = n_i$; $I = I_e + I_h$ | per m³ | pure crystal | pairs are made together |
| $n_e n_h = n_i^2$ | n-type nₑ ≈ N_D; p-type nₕ ≈ N_A | equilibrium, one temperature | recombination balances generation |
| Barrier $V_0 - V$ (forward), $V_0 + V$ (reverse) | V₀ barrier potential | below breakdown | the bias opposes or aids the junction field |
| $r_d = \dfrac{\Delta V}{\Delta I}$ | Ω | beyond the knee | the characteristic is not straight |
| $I = \dfrac{E - V_D}{R}$ | V_D = 0, ≈ 0.7 V (Si), ≈ 0.2 V (Ge) | diode forward biased | Kirchhoff's loop rule |
| $f_{out} = f$ (half-wave), $2f$ (full-wave) | Hz | any rectifier | one or two conducting half-cycles a cycle |
| $V_{out,peak} = V_m - V_D$ | Vₘ the voltage driving the conducting diode | no filter | the conducting diode keeps V_D |
| Breakdown voltage $> V_m$ (half-wave diode) | Vₘ the secondary's peak | ideal diode | the blocking diode takes the whole secondary voltage |
| (Entrance) $V_{dc} = V_m/\pi$ (half-wave), $2V_m/\pi$ (full-wave); centre-tap PIV $2V_m$ | ideal diodes | no filter | the mean of a half-sine is 2Vₘ/π |

## Derivations the board expects

There is no algebraic derivation; the board asks for the working of the rectifiers in order.
1. **The half-wave rectifier** (2–3 marks). The steps:
   1. the circuit: secondary, diode and load in series, output across the load;
   2. in the half-cycle that makes the diode's p side positive, it conducts and current passes through the load;
   3. in the other half-cycle it is reverse biased: no current, zero output;
   4. one pulse a cycle, all one way: input and output waveforms on one time axis.
2. **The centre-tap full-wave rectifier** (3–5 marks). The steps:
   1. the circuit: diodes from the two ends A and B, n sides joined, load to the centre tap;
   2. A positive with respect to the centre tap: D₁ conducts, D₂ is reverse biased;
   3. B positive: D₂ conducts, D₁ is reverse biased; the load current is in the same direction;
   4. two pulses a cycle, at twice the input frequency: waveforms with each pulse's diode marked.

## Diagrams to draw and label

- Band diagrams of a conductor (overlap), a semiconductor (small gap) and an insulator (wide gap).
- The silicon lattice with a broken bond, a free electron and a hole; with a donor atom; with an acceptor atom.
- The p-n junction: depletion layer, − ions on the p side and + ions on the n side, the field from n to p, the
  barrier potential.
- The diode symbol; forward- and reverse-bias circuits with a potentiometer, voltmeter, milliammeter (forward) and
  microammeter (reverse).
- The I–V characteristic: the knee in forward bias, the small reverse current, breakdown.
- Half-wave and centre-tap full-wave rectifiers with input and output waveforms; the capacitor across the load with
  the smoothed output.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Classify a solid by resistivity or by its bands; compound semiconductors; warming | mcq / ar / long | foundation / board |
| Holes and electrons in intrinsic crystals; n-type and p-type; neutrality | mcq / ar | foundation / board |
| Carrier concentrations from nₑnₕ = nᵢ² | long | board |
| Junction formation, barrier and depletion layer; effect of bias | mcq / ar / long | practice / board |
| Bias from the potentials of the two sides; reverse current | mcq / ar | practice / board |
| Current, resistor voltage, diode voltage and limiting resistor in one-diode loops | numeric / mcq | foundation / practice |
| Two diodes in series; opposite diodes side by side | numeric / mcq | practice / board |
| Entrance: parallel branches with two conducting diodes | numeric | entrance |
| Forward voltage from a measured current; dynamic resistance from two points of a graph | numeric | practice |
| Output frequency, interval between pulses, pulses in a time | numeric | foundation / practice |
| Peak output and peak load current of half-wave and centre-tap rectifiers | numeric | foundation / board |
| Which diode conducts, which way the load current goes, output polarity | mcq | foundation / practice |
| Least reverse rating of a half-wave diode from a transformer (`breakdown-rating`, CBSE) | numeric | board |
| Rectifiers in order; case study; filter | order / long | board |
| Entrance: average output; centre-tap peak inverse voltage | numeric / mcq / ar | entrance |

## Labs

- **Discover (`phy12-14.lab.semiconductor`, `semiconductor` model):** five views using only the bands, lattice,
  junction, curve, rectifier and labels layers. Bands for copper, silicon, germanium and diamond (a metal's gap reads
  "no gap", diamond's free electrons "almost none"); silicon or germanium doped 0–10 ppm with a pentavalent or
  trivalent impurity, recording nₑ, nₕ and their product to find nₑnₕ = nᵢ²; the junction's barrier and depletion
  layer from −10 V to +0.8 V bias (both read "no barrier left" once forward bias reaches the barrier); the silicon or
  germanium characteristic (the current reads "beyond the rating" past 200 mA); half-wave and centre-tap rectifiers on
  50 Hz mains with a capacitor filter. The learner predicts the effect of more doping, reverse bias, forward bias near
  the knee, the filter and a larger capacitor, and meets three challenges (enough holes, a safe forward current, a
  smooth supply).
