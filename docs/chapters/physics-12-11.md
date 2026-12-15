# Chapter map: Physics Class XII, chapter 11, Dual Nature of Radiation and Matter (`phy12-11`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 11 and the research notes (§3.1 row 11, §6 row 11):
- the CBSE 2026-27 lines and the reprint's sections 11.1 to 11.8 match: there is no NCERT-only or CBSE-only part;
- Davisson and Germer's experiment is in neither text, so nothing in the chapter mentions it, and the photoelectric
  lab's electron-gun and scattering views stay unused;
- the force and pressure of light on a surface are not in the reprint; they are an **Entrance extra** (JEE Main, JEE
  Advanced).

What the 2026-27 reprint no longer prints, and how the chapter handles it:
- **The table of work functions.** The text gives only caesium's value (in a worked example). Every question here
  states the work function it uses, and the lab names its six values as the lab's data.
- **λ for a particle of kinetic energy K, or an electron accelerated through V.** The reprint keeps λ = h/p = h/mv,
  K = ½mv² (with eV₀ = ½mv²max) and the electronvolt as the energy an electron gains across 1 V. The chapter builds
  λ = h/√(2mK) = h/√(2meV) from these three, in steps, and tags it CBSE (see the open point in the author's report).

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `electron-emission` | Electron emission, the work function and the electronvolt | XII-2 `pe-external` | all | full | 11.1, 11.2 | 1–2 |
| `photoelectric-observations` | Hertz's, Hallwachs' and Lenard's observations | `electron-emission` | all | full | 11.3 | 1–2 |
| `photocurrent` | Experimental study: intensity, collector potential, saturation current and stopping potential | `photoelectric-observations`, XII-3 `current` | all | full | 11.4, 11.4.1, 11.4.2 | 1–3 |
| `frequency-effect` | Frequency and the stopping potential; the threshold frequency; no time lag | `photocurrent` | all | full | 11.4.3 | 1–3 |
| `wave-theory-failure` | Why the wave picture fails | `frequency-effect`, XII-8 `field-amplitudes` | all | qualitative | 11.5 | 2–3 |
| `einstein-equation` | Einstein's photoelectric equation, threshold frequency and wavelength | `electron-emission`, `photocurrent`, `frequency-effect` | all | full | 11.6 | 1–3 |
| `stopping-line` | The V₀–ν straight line: slope h/e, intercepts and Millikan's measurement of h | `einstein-equation` | all | derivation-required | 11.6 | 2–5 |
| `photon` | The photon: E = hν, p = h/λ, its properties and photons per second | `einstein-equation`, XII-8 `em-wave-speed` | all | full | 11.7 | 1–3 |
| `matter-waves` | Dual nature and the de Broglie relation λ = h/p | `photon`, XII-10 `superposition` | all | full | 11.8 | 1–3 |
| `debroglie-energy` | λ from a kinetic energy or an accelerating potential; comparing particles | `matter-waves`, `electron-emission` | all | full | 11.8 (with 11.2, 11.4.2) | 2–3 |
| `radiation-pressure` | Force and pressure of a light beam on a surface (Entrance) | `photon` | jee-main, jee-adv | full | none | — |

**Misconceptions to target:**
- the electronvolt is a unit of potential; eV used as joules;
- brighter light gives faster electrons, or a larger stopping potential;
- light below the threshold frees electrons if it is bright enough or shines long enough;
- below the threshold the kinetic energy or stopping potential is "zero" (there is no emission at all);
- K_max = hν + φ₀, or the whole photon energy;
- ν₀ = h/φ₀; a larger work function gives a longer threshold wavelength;
- the V₀–ν line passes through the origin; its slope is h, or depends on the metal;
- a photon has no momentum; brighter light has more energetic photons;
- a heavier or faster particle has a longer de Broglie wavelength; λ depends on charge at a given momentum;
- λ = h/(2mK) without the root; the ratio of wavelengths equals the ratio of masses;
- (Entrance) a mirror feels the same force from light as a black surface.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| 1 eV = 1.6 × 10⁻¹⁹ J; K = eV across V volts | e = 1.6 × 10⁻¹⁹ C | from rest | work done by the field is qV |
| $K_{max} = eV_0$ | V₀ in V | above the threshold | the retarding field just stops the fastest electron |
| $E = h\nu = \dfrac{hc}{\lambda}$ | h = 6.63 × 10⁻³⁴ J s, c = 3 × 10⁸ m s⁻¹ | in vacuum | one quantum of radiation |
| $p = \dfrac{h\nu}{c} = \dfrac{h}{\lambda}$ | kg m s⁻¹ | | photon momentum |
| $N = \dfrac{P}{h\nu}$ | photons per second | one frequency | power over energy per photon |
| $K_{max} = h\nu - \phi_0 = h(\nu - \nu_0)$ | φ₀ in J or eV | ν ≥ ν₀ | energy conservation for one photon and one electron |
| $\nu_0 = \dfrac{\phi_0}{h}$, $\lambda_0 = \dfrac{hc}{\phi_0}$ | | | K_max = 0 at the threshold |
| $V_0 = \dfrac{h}{e}\nu - \dfrac{\phi_0}{e}$ | slope h/e, ν-intercept ν₀, V₀-intercept −φ₀/e | ν ≥ ν₀ | Einstein's equation over e |
| $\tfrac12 m v_{max}^2 = h\nu - \phi_0$ | mₑ = 9.1 × 10⁻³¹ kg | v ≪ c | K_max as kinetic energy |
| $\lambda = \dfrac{h}{p} = \dfrac{h}{mv}$ | m | any particle | de Broglie relation |
| $\lambda = \dfrac{h}{\sqrt{2mK}} = \dfrac{h}{\sqrt{2meV}}$ | K in J; V in V | v ≪ c, from rest | p = √(2mK), K = eV |
| (Entrance) $F = \dfrac{P}{c}$ absorbed, $\dfrac{2P}{c}$ reflected | P in W | normal incidence | N photons a second, each giving p or 2p |

## Derivations the board expects

1. **The V₀–ν straight line from Einstein's equation** (3 marks). The steps:
   1. one photon gives hν to one electron; φ₀ is spent escaping, so K_max = hν − φ₀;
   2. the stopping potential just stops the fastest electron: eV₀ = K_max;
   3. so V₀ = (h/e)ν − φ₀/e: a straight line of slope h/e, the same for every metal;
   4. V₀ = 0 at ν₀ = φ₀/h (the threshold), and the line produced back meets the V₀ axis at −φ₀/e.
2. **The de Broglie wavelength of an electron accelerated through V** (2–3 marks). The steps:
   1. from rest through V, the field does work eV: ½mv² = eV;
   2. p = mv = √(2meV);
   3. λ = h/p = h/√(2meV), shorter for a larger V.

## Diagrams to draw and label

- The photocell: evacuated tube, emitter C, collector A, quartz window W, monochromatic light, battery with a
  commutator, voltmeter and microammeter.
- Photocurrent against collector potential for three intensities at one frequency: one stopping potential −V₀,
  three saturation currents.
- Photocurrent against collector potential for three frequencies at one intensity: one saturation current, three
  stopping potentials.
- Photocurrent against intensity: a straight line through the origin.
- Stopping potential against frequency: straight lines of equal slope h/e for two metals, meeting the ν axis at ν₀
  and ν₀′.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Energy of a photon from ν or λ, in J and eV; momentum; photons per second from a power | numeric | foundation / practice |
| Energy gained across V; K_max from V₀ and back | numeric | foundation |
| Threshold frequency and wavelength from φ₀ | numeric | foundation |
| K_max, V₀ and v_max from φ₀ and the light; "is there any emission?" | numeric / mcq | foundation / practice |
| φ₀ from a stopping potential; λ for a stated V₀; ν₀ from a maximum speed | numeric | practice / board |
| h and φ₀ from two (ν, V₀) readings; V₀ from a graph's threshold | numeric | practice / board |
| What changes when the intensity, frequency or collector potential changes | mcq / ar | foundation / board |
| Saturation current from a power and a yield | numeric | board |
| Wave-theory failures; Hertz, Hallwachs, Lenard; photon properties | mcq / ar / long | foundation / board |
| de Broglie λ of an electron, of an everyday object; speed from λ | numeric | foundation / practice |
| λ through V or from K; comparing two particles; a photon and an electron of one wavelength | numeric / mcq | practice / board |
| Derivations in order: the V₀–ν line; λ through V | order / long | board |
| Entrance: force of light on absorbing and reflecting surfaces; φ₀ from a ratio of speeds | numeric | entrance |

## Labs

- **Discover (`phy12-11.lab.photoelectric`, `photoelectric` model):** a photocell with six metals (the lab's own
  work-function values), the wavelength (or frequency), the light's power and the collector potential, with the I–V
  graph, the V₀–ν line and a photon view over a spectrum strip. The learner predicts what brighter light and bluer
  light do to the stopping potential and the current, records V₀ against ν to find the straight line of slope h/e,
  and tunes the light to a stated stopping potential. Below the threshold the kinetic energy, stopping potential and
  speed read "no electrons", never 0. The model's electron-gun and scattering views are not used.
