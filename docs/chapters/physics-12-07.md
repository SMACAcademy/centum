# Chapter map: Physics Class XII, chapter 7, Alternating Current (`phy12-07`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 7 and plan 2B: the series LCR circuit is **phasors only** for CBSE (no differential-equation solution in any
CBSE item); CBSE teaches the **AC generator** here, although the NCERT reprint has it as section 6.8 of Ch 6; **LC
oscillations** are a JEE Advanced extra. The 2026-27 reprint has no section on LC oscillations or on the sharpness of
resonance: the quality factor appears only in the chapter's summary table of quantities, and the bandwidth not at
all, so both are tagged Entrance and kept out of every CBSE level.

Phase convention used throughout: φ is the angle by which the source voltage **leads** the current,
tan φ = (X_L − X_C)/R (positive when inductive). The reprint writes i = i_m sin(ωt + φ) with tan φ = (X_C − X_L)/R,
the same physics with the sign reversed; the lessons say so, and questions ask "lags or leads, and by how much".

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `alternating` | AC voltage and current, ω = 2πf, AC through a resistor, phasors (7.1–7.3) | XII-3 power | all four | full | 1 |
| `rms` | Peak and rms values (7.2) | `alternating` | all four | full | 1–2 |
| `inductor` | AC through a pure inductor; X_L = ωL; current lags by π/2 (7.4) | `alternating` | all four | full | 1–3 |
| `capacitor` | AC through a capacitor; X_C = 1/ωC; current leads by π/2 (7.5) | `alternating` | all four | full | 1–3 |
| `lcr-series` | Series LCR by phasors: impedance, phase, element voltages (7.6, 7.6.1) | `inductor`, `capacitor` | all four | phasors-only | 3–5 |
| `resonance` | Series resonance, ω₀ = 1/√(LC), tuning (7.6.2) | `lcr-series` | all four | full | 2–5 |
| `ac-power` | Average power, power factor and its cases (7.7) | `lcr-series`, `rms` | all four | full | 2–3 |
| `wattless` | Wattless current, choke coil, low power factor and line loss (7.7) | `ac-power` | all four | full | 1–2 |
| `generator` | AC generator: principle, parts, ε = NBAω sin ωt (NCERT 6.8) | `alternating` | all four | derivation-required | 3 |
| `transformer` | Ideal transformer, turns ratio, losses, transmission (7.8) | `alternating`, `ac-power` | all four | full | 2–5 |
| `sharpness` | Q factor and bandwidth (Entrance) | `resonance` | jee-main, jee-adv, neet | formula-only | — |
| `lc-oscillations` | LC oscillations (JEE Advanced) | `resonance` | jee-adv | full | — |

**Misconceptions to target:**
- the average of AC is zero, so it does not heat; meters and ratings give peak values;
- I = i_m/√2 turned the wrong way, or with 2 for √2, or the half-cycle mean 2/π;
- ω read as f; T = 1/ω;
- current leads in an inductor or lags in a capacitor; a pure L or C in phase like a resistor;
- X_L without 2π or with L in mH; X_C = ωC; X_C rising with f; a coil opposing DC; a capacitor passing DC;
- Z = R + X_L + X_C, or with X_L and X_C added, or each squared; rms element voltages adding to the supply;
- tan φ inverted; X_L > X_C taken as a leading current;
- Z = 0 at resonance; V_L = 0 at resonance; V_L never above the supply; RL circuits resonating; above f₀ capacitive;
- P = VI without cos φ, P = I²Z, power factor X/Z or Z/R; ratings as peak powers;
- wattless current taken as I cos φ, as no current, or as free to the supplier; choke and resistor equally wasteful;
- generator emf greatest where the flux is greatest; plane and normal angles confused; rev/s used as ω; area in cm²;
- turns ratio inverted; currents in the turns ratio; step-up giving more power; transformers on DC; line loss V²/r.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $v = v_m\sin\omega t$, $\omega = 2\pi f$ | v_m peak | sinusoidal supply | steadily turning coil |
| $I = i_m/\sqrt2$, $V = v_m/\sqrt2$, $P = I^2R$ | rms | sinusoids | ⟨sin²⟩ = ½ |
| $X_L = \omega L$, current lags π/2 | Ω, H | ideal coil | v = L di/dt |
| $X_C = 1/\omega C$, current leads π/2 | Ω, F | ideal capacitor | i = C dv/dt |
| $Z = \sqrt{R^2 + (X_L - X_C)^2}$, $\tan\varphi = (X_L - X_C)/R$ | φ: V ahead of I | series LCR | phasor triangle |
| $V^2 = V_R^2 + (V_L - V_C)^2$ | rms readings | series | phasor sum |
| $\omega_0 = 1/\sqrt{LC}$, Z = R | rad/s | L and C both present | X_L = X_C |
| $P = VI\cos\varphi = I^2R$, $\cos\varphi = R/Z$ | rms | steady AC | cos(2ωt − φ) averages to 0 |
| $I_q = I\sin\varphi$ | | any circuit | resolve I along and across V |
| $\varepsilon = NBA\omega\sin\omega t$ | A in m², ω = 2πν | axis ⊥ B | Faraday on NBA cos ωt |
| $V_s/V_p = N_s/N_p = I_p/I_s$ | rms | ideal transformer | same flux per turn; power in = out |
| $P_\text{loss} = (P/V)^2 r$ | | power factor 1 | line carries P/V |
| Entrance: $\Delta\omega = R/L$, $Q = \omega_0L/R$ | | series LCR | half power where \|X_L − X_C\| = R |
| JEE Adv: $q = q_0\cos\omega_0t$, $i_{\max} = q_0\omega_0$ | | no resistance | spring–mass analogue |

## Derivations the board expects

1. **rms value** (2 marks): p = i_m²R sin²ωt; ⟨sin²⟩ = ½; equate to I²R; I = i_m/√2.
2. **Current in L lags / in C leads by π/2** (3 marks): loop rule or q = Cv; integrate or differentiate; phase form;
   reactance; phasor diagram.
3. **Impedance of series LCR by phasors** (3–5 marks): labelled phasor diagram with I as reference (1); combine
   V_L and V_C; Pythagoras; Z; tan φ (storyboard `sb-lcr-impedance`).
4. **Resonance** (2 marks): X_L = X_C gives ω₀ = 1/√(LC); i_m–ω curves for two resistances.
5. **Average power** (3 marks): p = vi, product to sum, average, P = VI cos φ, the cases R alone and pure L.
6. **AC generator** (3 marks): principle, labelled diagram (1), flux NBA cos ωt, Faraday's law, ε₀ = NBAω
   (storyboard `sb-generator-emf`).
7. **Transformer** (5 marks, 2026-27 sample paper style): labelled diagram of a step-up transformer, principle,
   the two emfs, V_s/V_p = N_s/N_p, I_s/I_p = N_p/N_s, two losses with remedies (storyboard `sb-transformer`).

## Diagrams to draw and label

- Phasor diagrams for R, L and C alone; v and i against ωt for each.
- Series LCR phasor diagram and the impedance triangle.
- Resonance curves (i_m against ω) for two resistances.
- AC generator: armature, poles, axis, slip rings, brushes.
- Step-up transformer on a laminated core; the transmission chain (step up, line, step down).

## Graphs to sketch or read

- v and i against ωt for R, L and C; p = vi with its average for R and for pure L.
- X_L (a straight line through the origin) and X_C (a hyperbola) against f; their crossing at f₀.
- i_m against ω near resonance.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| rms ↔ peak; reading v = v_m sin ωt (rms, f, T, instantaneous value) | numeric | foundation |
| Peak current of a rated appliance; average heating with a peak current | numeric | practice |
| Phase of the current in R, L or C | mcq | foundation |
| X_L and X_C (L = k/π H, C = m/π µF at 50 Hz, or ω given); currents; effect of changing f | numeric / mcq | foundation / practice |
| Series LCR: Z, I, phase (lag or lead), element voltages, supply from voltmeter readings | numeric / mcq | foundation / practice / board |
| Resonance: ω₀ or f₀, C or L for tuning, V_L and I at resonance, which side of resonance | numeric / mcq | foundation / practice / board |
| Power factor, average power, wattless component | numeric | foundation / practice |
| Generator: peak and rms emf, emf at an angle | numeric | foundation / practice |
| Transformer: V_s, N_s, I_p, transmission loss after stepping up | numeric | foundation / practice / board |
| Assertion–reason on heating, coils and DC, element voltages, resonance, power factor, generator, transformer | ar | board |
| Derivations in order (impedance, generator emf, turns ratio) | order | board |
| 2-, 3- and 5-mark long answers with marks per point (two 5-mark items: transformer, LCR and resonance) | long | board |
| Entrance: Q and bandwidth; LC current and energy; spring analogy | numeric / mcq | entrance |

## Labs

- **Discover (`phy12-07.lab.lcr`, accircuit model):** starts on the resistor (the model's default is the inductor).
  Phase mode shows which of v and i peaks first for R, L and C; LCR mode the impedance and the resonance curve; Power
  mode the power factor and the wattless current of a pure coil; Transformer mode the turns ratio and the line loss
  at the secondary voltage; an "LC (Entrance)" mode holds the LC oscillation and Q. The learner predicts how the
  current through a coil and through a capacitor changes with f, how the current grows towards resonance and how
  the secondary voltage follows the turns; then finds resonance from a frequency table. Every readout the model
  sets to a stand-in (an absent element's voltage or reactance, f₀, Q and bandwidth outside LCR, the capped line
  loss) names it instead. The XII-8 views (charging capacitor, wave, spectrum) are not used. The model has no
  generator view, so the generator is taught in the lesson and the questions only.
