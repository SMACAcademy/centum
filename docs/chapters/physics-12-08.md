# Chapter map: Physics Class XII, chapter 8, Electromagnetic Waves (`phy12-08`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 8: displacement current is the **basic idea** only for CBSE, and transverse nature is **qualitative**. The
2026-27 reprint has no section on the momentum or radiation pressure of the waves, and does not teach energy
density or intensity, so those are not taught as CBSE content.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `displacement-current` | Displacement current (basic idea), Ampère–Maxwell law | Ampère's law, capacitors | cbse12, jee-main, jee-adv, neet | qualitative | 8.2 | 1–3 |
| `displacement-current-calc` | Displacement current in numbers; B between circular plates (Entrance) | `displacement-current` | jee-main, jee-adv, neet | full | 8.2 | — |
| `em-sources` | Sources: accelerated charges radiate at their own frequency | `displacement-current` | all | qualitative | 8.3.1 | 1–3 |
| `em-wave-nature` | Transverse nature: E ⊥ B ⊥ travel, in phase, along E × B; no medium | `displacement-current`, `em-sources` | all | qualitative | 8.3.2 | 1–2 |
| `em-wave-speed` | c = 1/√(μ₀ε₀) = νλ; the same for all wavelengths; v = 1/√(με) | `em-wave-nature` | all | full | 8.3.2 | 1–2 |
| `field-amplitudes` | Plane-wave fields, k = 2π/λ, ω = 2πν, E₀ = cB₀ | `em-wave-nature`, `em-wave-speed` | all | full | 8.3.2 | 1–2 |
| `em-spectrum` | Order of the bands, rough ranges, overlapping edges | `em-wave-speed` | all | full | 8.4 | 1–2 |
| `spectrum-uses` | Production, detection and uses of each band | `em-spectrum` | all | full | 8.4.1–8.4.7 | 1–3 |
| `em-energy` | Energy density and intensity (Entrance) | `field-amplitudes` | jee-main, jee-adv, neet | full | none | — |

**Misconceptions to target:**
- displacement current is charge crossing the gap;
- there is no magnetic field between charging plates;
- a steady field gives a displacement current;
- a charge in uniform motion, or a steady current, radiates;
- uniform circular motion is not accelerated;
- the radiated frequency is twice the oscillation frequency;
- B lies along the direction of travel, or parallel to E; B × E taken for the direction of travel;
- electromagnetic waves need a medium;
- higher frequencies travel faster in vacuum;
- B₀ = c/E₀ or B₀ = cE₀; prefixes (kHz, MHz, GHz, nm, nT) left out;
- the spectrum read the wrong way (wavelength order against frequency order); neighbouring bands swapped;
- remotes use radio, ovens use infrared, radar uses long radio waves, bone images use gamma rays;
- UV passes through glass; infrared heats because it is faster.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $i_d = \varepsilon_0\dfrac{d\Phi_E}{dt}$ | A | any changing E | between plates Φ_E = Q/ε₀, so ε₀ dΦ_E/dt = dQ/dt |
| $\oint \mathbf{B}\cdot d\mathbf{l} = \mu_0\left(i_c + \varepsilon_0\dfrac{d\Phi_E}{dt}\right)$ | | any loop, any surface | total current the same through every surface |
| $c = \dfrac{1}{\sqrt{\mu_0\varepsilon_0}} = \nu\lambda$ | 3 × 10⁸ m s⁻¹ | vacuum, every wavelength | from Maxwell's equations |
| $v = \dfrac{1}{\sqrt{\mu\varepsilon}}$ | | a medium | ε and μ replace ε₀ and μ₀ |
| $E_x = E_0\sin(kz - \omega t)$, $B_y = B_0\sin(kz - \omega t)$ | k = 2π/λ, ω = 2πν | plane wave along z | fields in phase, ω = ck |
| $E_0 = cB_0$ | V m⁻¹, T | vacuum | from Maxwell's equations |
| Entrance: $i_d = \varepsilon_0A\dfrac{dE}{dt} = C\dfrac{dV}{dt}$ | | uniform field between plates | Φ_E = EA, E = V/d |
| Entrance: $B = \dfrac{\mu_0 i r}{2\pi R^2}$, r < R | T | circular plates | encloses r²/R² of i_d |
| Entrance: $\langle u\rangle = \tfrac12\varepsilon_0E_0^2$, $I = \tfrac12c\varepsilon_0E_0^2$ | J m⁻³, W m⁻² | plane wave, cycle average | equal shares in E and B |

## Derivations the board expects

1. **Need for displacement current** (3 marks, CBSE basic idea). The steps:
   1. a loop round the lead and a flat surface: B(2πr) = μ₀i;
   2. a pouch-shaped surface through the gap: no conduction current, so a contradiction;
   3. the field between the plates, E = Q/(ε₀A), and its flux Φ_E = Q/ε₀;
   4. ε₀ dΦ_E/dt = dQ/dt = i, the displacement current;
   5. the Ampère–Maxwell law;
   6. i_c outside, i_d between the plates, equal; changing E makes B.

## Diagrams to draw and label

- A charging capacitor with a loop round the lead, a flat surface and a pouch-shaped surface through the gap.
- A plane electromagnetic wave: E and B as in-phase sine curves on perpendicular axes, with the direction of travel.
- The spectrum as a band chart, wavelength increasing one way and frequency the other.

## Graphs to sketch or read

- E and B against z at one instant (in phase).
- Entrance: B against r for circular plates: rising linearly to the edge, then falling as 1/r.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| λ from ν (AM, short wave, TV, radar, microwave links) and ν from λ | numeric | foundation |
| Frequency radiated by an oscillating charge | mcq | foundation |
| B₀ from E₀ and E₀ from B₀ (nT) | numeric | foundation / practice |
| λ or ν from a wave equation; band from a wave equation | numeric / mcq | practice / board |
| Speed in a medium from ε_r and μ_r; radar echo distance; wavelength change across a tuning band | numeric | practice / board |
| Direction of B from E and the travel, and the other way; B as a vector at a point | mcq | practice / board |
| Band from λ or from ν; uses of each band; order of a set of bands | mcq | foundation / practice |
| Assertion–reason on displacement current, sources, medium, UV and glass, heat waves, band edges | ar | board |
| The spectrum in order; the displacement-current argument in order | order | board |
| 2- and 3-mark answers: displacement current, plane-wave sketch, uses and sources, speed | long | board |
| Entrance: i_d from dE/dt or dV/dt, B inside plates, c from μ₀ε₀, energy density, intensity | numeric / mcq | entrance |

No 5-mark item: CBSE asks this chapter in 1- to 3-mark questions.

## Storyboard (no lab)

- `sb-displacement-current`: why Ampère's law needs a second term between capacitor plates, six steps of ½ mark each.
