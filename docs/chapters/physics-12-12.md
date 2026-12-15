# Chapter map: Physics Class XII, chapter 12, Atoms (`phy12-12`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 12 and the research notes (§3.1 row 12, §6 row 12):
- the CBSE 2026-27 lines are alpha-particle scattering, Rutherford's model, the Bohr model of hydrogen with the
  radius, speed and energy of the nth orbit, and hydrogen line spectra **qualitative only**;
- the reprint's sections 12.1 to 12.6 match these lines: Thomson's model, the Geiger–Marsden experiment with the
  impact parameter and distance of closest approach, the electron's orbit, atomic spectra, Bohr's postulates and
  energy levels, line spectra from level jumps, and de Broglie's explanation of the second postulate;
- the 2026-27 sample paper asks de Broglie's explanation of the second postulate (2 marks), so it is a CBSE board item;
- the Rydberg formula, series wavelengths, series limits and hydrogen-like ions are an **Entrance extra** (JEE Main,
  JEE Advanced, NEET): no CBSE-tagged item calculates a hydrogen line's wavelength or names a series limit.

What the 2026-27 reprint no longer prints, and how the chapter handles it:
- **The Rydberg formula and the series formulas.** The text shows the Lyman, Balmer and Paschen series only by name
  in a figure, with no formula. The chapter names the series and their regions qualitatively for CBSE and keeps the
  formula in the Entrance concept `rydberg-series`.
- **Which level each series lands on.** Not stated in the text. The CBSE items say only which series is in the
  ultraviolet, visible or infrared; the landing levels are in the lab (as the model's labels) and in the Entrance
  lesson.
- **The number of lines n(n − 1)/2.** Not in the text; it follows from hν = Eᵢ − E_f for every pair of levels, and the
  reprint's own exercises ask which lines hydrogen gives after electron bombardment. It stays CBSE
  (rulings-2-phy12-12 R2-01).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `alpha-scattering` | Thomson's model and the alpha-particle scattering experiment | XII-1 `coulomb` | all | full | 12.1, 12.2 | 1–3 |
| `alpha-trajectory` | Impact parameter and distance of closest approach | `alpha-scattering`, XII-2 `pe-system` | all | full | 12.2.1 | 1–3 |
| `nuclear-model` | Rutherford's nuclear model and the electron's orbit | `alpha-scattering`, XII-2 `pe-system` | all | full | 12.2, 12.2.2 | 1–2 |
| `line-spectra` | Emission and absorption line spectra (qualitative) | XII-8 `em-spectrum` | all | qualitative | 12.3, 12.5 | 1–2 |
| `rutherford-failure` | Why Rutherford's model needs changing | `nuclear-model`, `line-spectra`, XII-8 `em-sources` | all | qualitative | 12.4 | 1–2 |
| `bohr-postulates` | Bohr's three postulates | `rutherford-failure`, `line-spectra` | all | full | 12.4 | 1–3 |
| `bohr-orbits` | Radius and speed of the nth orbit | `bohr-postulates`, `nuclear-model` | all | derivation-required | 12.4 | 2–5 |
| `bohr-energy` | Energy of the nth orbit; K = −E, U = 2E; ionisation energy | `bohr-orbits`, `nuclear-model` | all | derivation-required | 12.4 | 2–5 |
| `energy-levels` | Level diagram, excitation, ionisation and the photon from a jump | `bohr-energy`, `bohr-postulates` | all | full | 12.4.1, 12.5 | 1–3 |
| `debroglie-orbits` | De Broglie's explanation of Bohr's second postulate | `bohr-postulates`, `bohr-orbits`, XII-10 `superposition` | all | full | 12.6 | 2 |
| `bohr-limitations` | What Bohr's model cannot do | `debroglie-orbits`, `energy-levels` | all | qualitative | 12.6 | 1–2 |
| `rydberg-series` | Series wavelengths, the Rydberg formula and hydrogen-like ions (Entrance) | `energy-levels`, `line-spectra` | jee-main, jee-adv, neet | full | none | — |

**Misconceptions to target:**
- most alpha particles bounce back; the electrons deflect them; Thomson's spread-out charge could turn them back;
- a larger impact parameter gives a larger deflection; the distance of closest approach is the nuclear radius;
- the alpha particle's charge is e; energies in MeV used as joules;
- a constant-speed circular orbit is not accelerated, so it does not radiate;
- the photon's frequency is the electron's frequency of revolution;
- the second postulate quantises the energy rather than the angular momentum;
- r ∝ n; the electron is faster in higher orbits; L ∝ n²;
- a bound electron's energy is positive; K = E; U = E;
- levels are evenly spaced; an atom absorbs any photon below 13.6 eV;
- the excitation energy is the upper level's energy alone, or uses the difference of the n values;
- n = 2 is the second excited state;
- a gas gives one line per level, or n − 1 lines from level n;
- every orbit holds one de Broglie wavelength; the waves fit the radius rather than the circumference;
- Bohr's model works for helium and predicts line intensities;
- (Entrance) λ ∝ the Rydberg bracket instead of its inverse; Z instead of Z² for hydrogen-like ions.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $F = \dfrac{1}{4\pi\varepsilon_0}\dfrac{(2e)(Ze)}{r^2}$ | 1/(4πε₀) = 9 × 10⁹ N m² C⁻² | alpha particle and nucleus | Coulomb's law |
| $d = \dfrac{1}{4\pi\varepsilon_0}\dfrac{2Ze^2}{K}$ | K in J (1 MeV = 1.6 × 10⁻¹³ J) | head-on, nucleus at rest | K becomes potential energy at the turning point |
| $K = \dfrac{e^2}{8\pi\varepsilon_0 r}$, $U = -\dfrac{e^2}{4\pi\varepsilon_0 r}$, $E = -\dfrac{e^2}{8\pi\varepsilon_0 r}$ | r orbit radius | hydrogen | the Coulomb pull is the centripetal force |
| $L = mvr = \dfrac{nh}{2\pi}$ | n = 1, 2, 3, … | stationary orbits | Bohr's second postulate |
| $r_n = \dfrac{\varepsilon_0 n^2 h^2}{\pi m e^2} = n^2 r_1$ | r₁ ≈ 5.3 × 10⁻¹¹ m | hydrogen | force balance and the quantum condition |
| $v_n = \dfrac{e^2}{2\varepsilon_0 n h} = \dfrac{v_1}{n}$ | v₁ ≈ 2.2 × 10⁶ m s⁻¹ | hydrogen | the same two equations |
| $E_n = -\dfrac{me^4}{8n^2\varepsilon_0^2h^2} = -\dfrac{13.6}{n^2}$ eV | −2.18 × 10⁻¹⁸ J/n² | hydrogen | rₙ in E = −e²/(8πε₀r) |
| $h\nu = E_i - E_f$ | h = 6.63 × 10⁻³⁴ J s | any jump | Bohr's third postulate |
| $\dfrac{n(n-1)}{2}$ lines | n highest level | a gas of many atoms | one line per pair of levels |
| $2\pi r_n = n\lambda$, $\lambda = \dfrac{h}{mv}$ | | stationary orbits | standing waves round the orbit |
| (Entrance) $\dfrac{1}{\lambda} = R\left(\dfrac{1}{n_f^2} - \dfrac{1}{n_i^2}\right)$ | R = 1.097 × 10⁷ m⁻¹ | hydrogen | hc/λ = Eᵢ − E_f |
| (Entrance) $E_n = -\dfrac{13.6Z^2}{n^2}$ eV, $r_n = \dfrac{n^2 r_1}{Z}$ | Z nuclear charge | one electron | Bohr's model with charge Ze |

## Derivations the board expects

1. **The radius and speed of the nth orbit** (3 marks). The steps:
   1. the Coulomb pull is the centripetal force: mv²/r = e²/(4πε₀r²);
   2. Bohr's condition: mvr = nh/2π;
   3. dividing: vₙ = e²/(2ε₀nh);
   4. substituting back: rₙ = ε₀n²h²/(πme²), so rₙ ∝ n².
2. **The energy of the nth orbit** (3 marks, or 5 with the postulates). The steps:
   1. K = e²/(8πε₀r) and U = −e²/(4πε₀r);
   2. E = −e²/(8πε₀r);
   3. with rₙ: Eₙ = −me⁴/(8n²ε₀²h²) = −13.6/n² eV.
3. **De Broglie's explanation of the second postulate** (2 marks). The steps:
   1. λ = h/mv for the electron;
   2. a standing wave needs 2πrₙ = nλ;
   3. so mvₙrₙ = nh/2π.
4. **The distance of closest approach** (2 marks): K = (1/4πε₀)(2e)(Ze)/d, so d = 2Ze²/(4πε₀K).

## Diagrams to draw and label

- The Geiger–Marsden apparatus: source, lead collimator, thin gold foil, zinc sulphide screen and microscope on a
  rotating arm, vacuum chamber, scattering angle θ.
- Alpha-particle paths near a nucleus for several impact parameters; the head-on path turning back.
- The hydrogen energy-level diagram: n = 1 (−13.6 eV), 2 (−3.40 eV), 3 (−1.51 eV), 4 (−0.85 eV), ∞ (0 eV), with
  downward arrows for emission.
- A standing wave of n wavelengths round a circular orbit.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Distance of closest approach from K and Z; how it changes with K or Z; K for a stated distance | numeric / mcq | foundation / practice / board |
| Radius, speed, angular momentum of the nth orbit from r₁, v₁, h; n from a radius | numeric | foundation / practice |
| rₙ, vₙ, Eₙ from the constants | numeric | board |
| How r, v, L change between two orbits | mcq | foundation |
| Eₙ from −13.6/n² eV; K and U from E; n from an energy; ionisation from level n | numeric | foundation / practice |
| Excitation energy; the photon from a jump in eV and J; its frequency from two stated levels | numeric | foundation / practice |
| Number of lines from level n; lines after electron bombardment | numeric | practice / board |
| De Broglie wavelength in the nth orbit; waves per orbit | numeric / mcq | practice |
| Scattering observations, Rutherford's failures, postulates, line spectra, limitations | mcq / ar / long | foundation / board |
| Derivations in order: radius, energy; de Broglie's explanation | order / long | board |
| Entrance: series wavelengths and limits, ratios of wavelengths, hydrogen-like ions, the region of a line | numeric / mcq | entrance |

## Labs

- **Discover (`phy12-12.lab.atom`, `hydrogen` model):** hydrogen only. The learner chooses the starting level
  (n = 2 to 6) and the landing level (n = 1 to 3), and sees the level diagram with the jump, the orbits to scale and
  the line in the spectrum. Level and photon energies read to 3 significant figures (the model's levels are the
  reprint's −13.6/n² eV, so −13.6, −3.40 and −1.51 eV; rulings-2-phy12-12 R2-06); the series and region are read as
  names, and the spectrum strip marks no series limit (R2-07). The learner predicts what raising either level does to the photon energy and to a level's energy,
  records the level energies for n = 2 to 6 to find Eₙ = −13.6/n² eV, and finds the jump that gives 10.2 eV and the
  least energetic photon. No activity checks a wavelength as a number, and the model's He⁺, Li²⁺, wavenumber and
  series-limit readouts are not used.
