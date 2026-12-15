# Chapter map: Physics Class XII, chapter 13, Nuclei (`phy12-13`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 13 and the research notes (§3.1 row 13, §6 row 13):
- the CBSE 2026-27 lines cover composition and size, the nuclear force, the mass-energy relation, mass defect,
  binding energy per nucleon and its variation with A, fission and fusion;
- the reprint's section 13.6 (radioactivity: α, β and γ decay, qualitative) and 13.7.3 (controlled thermonuclear
  fusion) are **NCERT-only**: taught, tagged for JEE and NEET, never `cbse12`, never in a CBSE level or the checkpoint;
- the graph of the potential energy of a pair of nucleons against their separation is **CBSE** (asked in the 2026
  board paper): taught with a figure and asked in a board item;
- the neutron separation energy from atomic masses is an **Entrance extra** (JEE Main, JEE Advanced).

What the 2026-27 reprint no longer prints, and how the chapter handles it:
- **The decay law and half-life.** 13.6 is qualitative only; nothing in the chapter asks for N(t), λ or T½.
- **Tables of atomic masses.** The reprint gives only the masses its own examples use. Every question here prints the
  masses it uses (standard mass tables), and states 1 u = 931.5 MeV/c² with m(¹H), mₙ or mₚ from the facts package.

## Concepts

| id | Title | Builds on | Exams | Depth | NCERT | Marks typically |
|---|---|---|---|---|---|---|
| `composition` | Atomic mass unit; Z, N, A; isotopes, isobars, isotones; the neutron | — | all | full | 13.1, 13.2 | 1 |
| `nuclear-size` | R = R₀A^(1/3); nuclear density independent of A | `composition` | all | derivation-required | 13.3 | 1–3 |
| `mass-energy` | E = mc²; 1 u = 931.5 MeV | `composition` | all | full | 13.4.1 | 1–2 |
| `mass-defect` | Mass defect, binding energy, binding energy per nucleon | `mass-energy`, `composition` | all | full | 13.4.2 | 2–3 |
| `binding-curve` | Variation of E_bn with A; saturation; why fission and fusion release energy | `mass-defect` | all | full | 13.4.2 | 2–5 |
| `nuclear-force` | Properties of the nuclear force; potential energy of a nucleon pair | `binding-curve`, XII-1 `coulomb`, XII-2 `pe-system` | all | qualitative | 13.5 | 2–3 |
| `radioactivity` | α, β and γ decay (NCERT only) | `composition` | jee-main, jee-adv, neet | qualitative | 13.6 | — |
| `q-value` | Q-value from masses; exothermic and endothermic | `mass-defect`, `mass-energy` | all | full | 13.7 | 2–3 |
| `fission` | Fission of ²³⁵U, about 200 MeV; reactors and chain reactions in outline | `binding-curve`, `q-value` | all | full | 13.7.1 | 2–3 |
| `fusion` | Fusion, the Coulomb barrier, the Sun's proton–proton cycle | `binding-curve`, `q-value`, `nuclear-force`, XII-2 `pe-system` | all | full | 13.7.2 | 2–3 |
| `controlled-fusion` | Controlled thermonuclear fusion (NCERT only) | `fusion` | jee-main, jee-adv, neet | qualitative | 13.7.3 | — |

**Misconceptions to target:**
- 1 u is the mass of a hydrogen atom or a proton; A counts neutrons; isotopes share A;
- R ∝ A or √A; a ratio of radii is the ratio of mass numbers; the volume scaled like R, not R³; heavier nuclei are
  denser;
- c not squared in E = mc²; grams used as kilograms; dividing by 931.5;
- rest mass is conserved in a reaction; chemical changes change no mass at all;
- the mass defect taken as nucleus minus parts; mₚ used with atomic masses; per nucleon divided by Z;
- the nucleus with the largest total binding energy is the most stable; the curve peaks at uranium;
- the flat middle of the curve shows a long-range force; splitting light nuclei releases energy;
- the nuclear force is always attractive, acts only between protons, follows an inverse square law;
- Q taken as final minus initial mass; a neutron left out of the mass sums;
- fission always splits evenly; the fragments are stable; fusion is easy, or works at the average thermal energy;
- (NCERT only) β decay changes A; the β electron comes from the shells; fusion reactors already run.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| 1 u = 1.660539 × 10⁻²⁷ kg ≡ 931.5 MeV | u | | 1/12 of a carbon-12 atom; E = mc² for 1 u |
| $R = R_0A^{1/3}$ | R₀ = 1.2 fm | estimate | volume ∝ A |
| $\rho = \dfrac{3m_u}{4\pi R_0^3}$ ≈ 2.3 × 10¹⁷ kg m⁻³ | mᵤ ≈ 1 u | every nucleus | A cancels |
| $E = mc^2$ | c = 3 × 10⁸ m s⁻¹ | always | mass is energy |
| $\Delta M = Zm_p + (A - Z)m_n - M$ | m(¹H) for mₚ with atomic masses | | electrons cancel |
| $E_b = \Delta Mc^2$, $E_{bn} = E_b/A$ | MeV | | energy to free every nucleon |
| $Q = (\Sigma m_i - \Sigma m_f)c^2$ | Q > 0 exothermic | A and Z balance | lost rest mass becomes kinetic energy |
| Q ≈ Σ(A E_bn) after − Σ(A E_bn) before | free nucleons count 0 | estimates | gain in binding energy |

## Derivations the board expects

1. **Nuclear density does not depend on A** (2–3 marks). The steps:
   1. mass m ≈ A mᵤ;
   2. R = R₀A^(1/3), so V = (4/3)πR₀³A;
   3. ρ = m/V = 3mᵤ/(4πR₀³): no A; about 2.3 × 10¹⁷ kg m⁻³.
2. **Binding energy per nucleon from masses** (3 marks, one each): the mass defect; × 931.5 MeV; ÷ A.
3. **Energy of a fission from the curve** (2–3 marks): binding before (A × E_bn of the parent), binding after (the
   fragments), the difference.

## Diagrams to draw and label

- Binding energy per nucleon against A: steep rise, peak near A = 56 (about 8.75 MeV), flat at about 8 MeV for
  30 < A < 170, about 7.6 MeV at A = 238, fusion and fission regions.
- Potential energy of a pair of nucleons against separation: repulsive core, minimum at r₀ ≈ 0.8 fm, attractive
  beyond, zero after a few fm.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Radius from A; ratio of radii; A from a ratio of radii | numeric | foundation / practice |
| Density of a nucleus from its mass and R₀; what changes with A | numeric / mcq | foundation / practice |
| Energy of a mass; mass lost by a power source | numeric | foundation / practice |
| Mass defect; binding energy; per nucleon (atomic or nuclear mass) | numeric | foundation / board |
| Most tightly bound of four nuclei from total binding energies | mcq | practice |
| Q-value of a reaction from atomic masses; exothermic or endothermic | numeric / mcq | practice |
| Energy of a fission (masses, or binding energies per nucleon); energy of a mass of fuel | numeric | board |
| Fusion energy from binding energies per nucleon; which change releases energy | numeric / mcq | practice |
| Nuclear force properties; the nucleon-pair potential-energy graph | mcq / ar / long | practice / board |
| Reasoning chain: mass defect → E_bn → why fission and fusion release energy | order / long | board |
| Entrance: neutron separation energy; the product of α and β decays | numeric / mcq | entrance |

## Labs

- **Discover (`phy12-13.lab.nucleus`, `nucleus` model):** thirteen nuclei from ¹H to ²³⁸U with their radius and
  density, the mass defect and binding energy, the binding-energy curve (real nuclei as dots, a smooth model curve
  dashed, its broad top near A = 56–62; exam answers use the reprint's peak near A = 56) with a movable marker, and two
  reactions: the fission of ²³⁵U and hydrogen to helium in the Sun, whose arrows the curve's reactions layer draws (no
  deuterium–tritium arrows; examiner ruling R2-03). The learner
  predicts what happens to density, radius and binding energy per nucleon from light to heavy nuclei, records radius
  and density against A to find R ∝ A^(1/3), and finds the top of the curve. Below A = 10 the model curve's reading
  shows "too rough to read", never a number. The model's decay, emission and chain-reaction views and its
  deuterium–tritium reaction are not used.
