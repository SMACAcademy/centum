# Chapter map: Physics Class XII, chapter 5, Magnetism and Matter (`phy12-05`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 5 and the NCERT-vs-CBSE row for chapter 5 in `docs/research/cbse-physics.md`:
- the bar magnet as an equivalent solenoid, the dipole field on the axis and the equator, and the torque on a bar
  magnet are **qualitative only** for CBSE: no CBSE-tagged numerical item tests them; their numericals are tagged
  Entrance (JEE Main, NEET);
- Gauss's law for magnetism (5.3) is not named by CBSE but the 2026-27 sample paper asks it, so it is CBSE scope;
- magnetic intensity H, susceptibility and permeability (5.4) are NCERT only: taught, tagged JEE Main and NEET, with a
  "not in the CBSE 2026-27 theory syllabus" note; CBSE keeps "magnetisation of materials";
- the 2026-27 reprint has no section on the Earth's magnetism or on hysteresis, so nothing here teaches or asks them;
- JEE Advanced lists neither bar magnets nor the magnetic properties of matter, so no item carries jee-adv.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `bar-magnet` | Poles, no monopoles, cutting a magnet, testing for a magnet (5.1, 5.2) | Class 10 magnetism | cbse12, jee-main, neet | qualitative | 1 |
| `field-lines` | Properties of magnetic field lines (5.2.1) | `bar-magnet` | cbse12, jee-main, neet | full | 1–2 |
| `equivalent-solenoid` | Bar magnet as an equivalent solenoid; m = NIA (5.2.2) | `bar-magnet`, `field-lines` | cbse12 (qualitative), jee-main, neet | qualitative | 2–3 |
| `dipole-field` | Axial and equatorial fields of a short magnet (5.2.2, 5.2.4) | `equivalent-solenoid` | cbse12 (qualitative), jee-main, neet | qualitative | 1 |
| `dipole-in-field` | Torque m × B and energy −m·B in a uniform field (5.2.3, 5.2.4) | `bar-magnet` | cbse12 (qualitative), jee-main, neet | qualitative | 1–2 |
| `gauss-magnetism` | Gauss's law for magnetism (5.3) | `field-lines` | cbse12, jee-main, neet | full | 1–2 |
| `magnetisation` | M = m_net/V; B = B₀ + μ₀M (5.4) | `equivalent-solenoid` | cbse12, jee-main, neet | full | 1–2 |
| `intensity-susceptibility` | H, χ, μᵣ, μ; B = μ₀(H + M) (5.4, NCERT only) | `magnetisation` | jee-main, neet | full | — |
| `materials` | Dia- and paramagnetism, the three classes and their examples (5.5–5.5.2) | `magnetisation` | cbse12, jee-main, neet | full | 2–3 |
| `ferromagnetism` | Domains; hard and soft ferromagnets (5.5.3) | `materials` | cbse12, jee-main, neet | full | 2–3 |
| `temperature` | Effect of temperature; Curie temperature; Curie's law (Entrance) (5.5.2, 5.5.3) | `materials`, `ferromagnetism` | cbse12 (qualitative), jee-main, neet | qualitative | 1–3 |

**Misconceptions to target:**
- cutting a magnet separates its poles; a monopole can exist; attraction proves both bars are magnets;
- field lines start at N and stop at S, run N to S inside, cross, or are lines of force;
- the end of a solenoid with an anticlockwise current is a S pole;
- the equatorial field points along m; the axial and equatorial fields are equal; a dipole field falls as 1/r²;
- a uniform field pulls a magnet; θ = 180° is stable; τ = mB cos θ;
- the flux through each part of a closed surface is zero; the curved part of a closed surface carries no flux;
- magnetisation is the total moment; cm³ used as m³;
- H depends on the core; μᵣ = χ;
- diamagnets are weakly attracted; copper or water is paramagnetic; every metal is ferromagnetic;
- soft iron makes permanent magnets;
- heating strengthens a paramagnet; a hot ferromagnet becomes diamagnetic; °C in Curie's law.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\sum \vec B\cdot\Delta\vec S = 0$ | Wb | any closed surface | no monopoles: lines close |
| $M = m_{\text{net}}/V$ | A m⁻¹ | any sample | moment per unit volume |
| $B = B_0 + \mu_0 M$, $B_0 = \mu_0 nI$ | T | cored long solenoid | the core's dipoles add their field |
| $\tau = mB\sin\theta$, $U = -mB\cos\theta$ | N m, J | uniform field (qualitative for CBSE) | the end forces form a couple |
| $B_A = \dfrac{\mu_0}{4\pi}\dfrac{2m}{r^3}$, $B_E = \dfrac{\mu_0}{4\pi}\dfrac{m}{r^3}$ | T, r in m | r ≫ l (Entrance numericals) | electric dipole with p → m |
| $m = NIA$ | A m² | solenoid (Entrance numericals) | each turn is a loop of moment IA |
| $B = \mu_0(H + M)$, $M = \chi H$, $\mu_r = 1 + \chi$ | H, M in A m⁻¹ | NCERT only | split of the field into free-current and material parts |
| $\chi = C/T$ | T in K | paramagnets (Entrance) | thermal motion scrambles the moments |

## Derivations and reasoning the board expects

1. **Bar magnet as an equivalent solenoid** (3 marks, qualitative): matching field patterns; Ampère's hypothesis;
   surface currents like turns; cutting gives two magnets; the far field has the same form; equal moments.
2. **Gauss's law for magnetism** (2–3 marks): closed surface and area elements; ΔΦ = B·ΔS; closed lines; ∑ = 0;
   contrast with q/ε₀ (no monopoles).
3. **Diamagnetism** (2 marks, steps in order): orbital current loops; moments cancel; induction changes the electrons'
   speeds; net moment against the field; pushed towards the weaker field.

## Diagrams to draw and label

- Field lines of a bar magnet and of a finite solenoid (with the current direction and the N end).
- A closed surface round a pole, with the lines entering and leaving.
- A magnet in a uniform field: B, m, θ and the torque.
- Field lines near a diamagnetic and a paramagnetic sample; random and aligned domains.

## Graphs to sketch or read

- U = −mB cos θ against θ (least at 0°, greatest at 180°).
- A paramagnet's susceptibility against temperature (falling as 1/T: Entrance).

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Properties of field lines; what cutting a magnet gives; which test proves a magnet | mcq | foundation |
| Pole at a solenoid's end from the current's sense; why a magnet is like a solenoid | mcq | foundation |
| Direction of the field on the axis or equator (fixed compass choices) | mcq | foundation |
| Torque, equilibrium and energy at 0°, 90°, 180° | mcq | foundation |
| Net flux through a closed surface; flux through the curved part of a closed surface (straight and tilted field, signed) | mcq / numeric | foundation / practice / board |
| Magnetisation from moment and volume; from atoms per m³, atomic moment and the fraction aligned | numeric | foundation / board |
| Classify a substance by example, behaviour or atomic picture; behaviour of a class; identify three rods | mcq | foundation / practice / board |
| Effect of heating or cooling a para- or ferromagnet | mcq | practice |
| Assertion–reason on field lines, Gauss's law, materials, temperature, hard and soft ferromagnets | ar | board |
| 2-, 3- and 5-mark long answers with marks per point | long | board |
| Entrance: axial and equatorial fields, their ratio, torque and work on a magnet, torque on a solenoid, H, B and M in a cored solenoid, Curie's law | numeric / mcq / order | entrance |

## Labs

- **Discover (`phy12-05.lab.magnets`, magmatter model):** a short bar magnet with a probe on its axis or equator and a
  closed surface round its N pole (Gauss's law), the magnet in a uniform field (torque, energy, stable and unstable
  equilibrium), and samples in a solenoid (dia-, para- and ferromagnets, heated past the Curie temperature). The learner
  predicts how the field falls with distance, how the energy changes on turning the magnet round and how oxygen's
  susceptibility changes on warming, then finds the 1/r³ law from a table. The model's Earth and hysteresis views are
  not used (outside the 2026-27 text), nor the swinging needle's period; the model's susceptibilities and Curie
  temperatures are illustrative and no question quotes them.
