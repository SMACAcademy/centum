# Chapter map: Physics Class XII, chapter 2, Electrostatic Potential and Capacitance (`phy12-02`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 2 and plan 2C: the **energy stored in a capacitor is formula only, with no derivation, for CBSE** (the
2026-27 reprint derives it in 2.15), so its derivation, the work done by the battery, a metal slab, two dielectrics
side by side and the force between the plates are Entrance items, never cbse12. The electrostatics of conductors and
electrostatic shielding (2.9) are in scope. The relation E = −dV/dl (2.6.1) is taught with equipotential surfaces:
the 2026-27 sample paper asks it in Q31(B). The lab's conducting sphere in a steady outside field goes beyond 2.9
and is labelled Entrance; no CBSE item uses it.

Constants, stated in every question that needs one: k = 1/(4πε₀) = 9 × 10⁹ N m² C⁻² (potential and energy of
charges), ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² (plates and energy density), e = 1.6 × 10⁻¹⁹ C. The potential is zero at
infinity unless a question says otherwise; W means the work of the outside agent, the field's being its negative.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `potential` | Potential and potential difference; work q ΔV is path independent; 1 V = 1 J/C (2.1, 2.2) | XII-1 field | all four | full | 1–2 |
| `point-potential` | Potential of a point charge, V = kQ/r, from the work done (2.3) | `potential` | all four | derivation-required | 1–3 |
| `dipole-potential` | Potential of a dipole, kp cos θ/r²; zero on the equatorial plane (2.4) | `point-potential` | all four | derivation-required | 1–3 |
| `system-potential` | Superposition of potentials; the charged shell (2.5) | `point-potential` | all four | full | 1–3 |
| `equipotentials` | Equipotential surfaces; E normal to them; E = −dV/dl (2.6, 2.6.1) | `point-potential` | all four | full | 1–5 |
| `pe-system` | Potential energy of two and three charges (2.7) | `point-potential` | all four | full | 1–3 |
| `pe-external` | Energy of charges in an outside field, the electron volt, U = −pE cos θ (2.8) | `potential`, `pe-system` | all four | full | 1–3 |
| `conductors` | Conductors and insulators, free and bound charges, the five properties, shielding (2.9) | `potential`, XII-1 Gauss | all four | full | 1–3 |
| `dielectrics` | Polar and non-polar molecules, polarisation P = ε₀χₑE, bound surface charge (2.10) | `conductors` | all four | full | 1–3 |
| `capacitance` | C = Q/V; parallel plates ε₀A/d; with a dielectric KC₀; a slab of thickness t (2.11–2.13) | `dielectrics`, XII-1 sheet | all four | derivation-required | 1–5 |
| `combinations` | Series and parallel combinations, mixed networks (2.14) | `capacitance` | all four | derivation-required | 1–5 |
| `capacitor-energy` | U = Q²/2C = ½CV² = ½QV, u = ½ε₀E², charge sharing (2.15) | `capacitance`, `combinations` | all four | **formula-only** | 1–3 |

**Entrance items on these concepts (no cbse12):** the derivation of U = Q²/2C; the battery's work QV and the heat
½QV; a metal slab, C = ε₀A/(d − t); two dielectrics side by side, C₀(K₁ + K₂)/2; the force between the plates,
Q²/2ε₀A.

**Misconceptions to target:**
- the work depends on the path; the agent's and the field's work confused; ΔV taken as V_start − V_end; no work
  when a charge is moved slowly; volt as N/C;
- V of a point charge as 1/r²; distances left in cm; a negative charge given a positive potential;
- a dipole's potential as 1/r or 1/r³; V = 0 on the equatorial plane read as E = 0; sin θ for cos θ; p = qa;
- potentials added as vectors or without signs; V = 0 read as E = 0; the zero of potential taken at the midpoint or
  found with 1/r²; the potential inside a charged shell taken as zero;
- E along an equipotential; E from low to high V; E = ΔV × d; equipotentials crossing;
- pair energy with 1/r² or the wrong sign; a pair left out or counted twice; the work to separate taken as U;
- eV as a unit of potential; 2e ignored; U = +pE cos θ or −pE sin θ; the antiparallel dipole called stable;
- a field inside a conductor; charge spread through its volume; V = 0 inside; σ/2ε₀ at its surface; shielding
  both ways; the ions of a metal drifting;
- a dielectric cancelling the field; bound charges taken as free; polar and non-polar swapped;
- C depending on Q or V; C ∝ d; cm² used as m²; K dividing C; d − t + tK; a thin slab taken as filling the gap;
  Q held fixed with the battery connected, V held fixed with it disconnected;
- series capacitances added, parallel ones combined as reciprocals; equal voltages in series; the larger share
  given to the larger capacitor; the wrong pair combined first in a mixed network;
- U = CV² or ½CV; no energy lost in sharing; the energy after a slab is inserted changing the wrong way.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $W_{RP} = q(V_P - V_R)$, $V = W_{\infty P}/q$ | 1 V = 1 J/C | electrostatic fields | conservative force |
| $V = kQ/r$ | k = 9 × 10⁹ | V = 0 at ∞ | work against kQ/r² from ∞ |
| $V = kp\cos\theta/r^2$ | p = q × 2a | r ≫ a | first order in a/r |
| $V = k\sum q_i/r_{iP}$; shell kq/R inside | signed sum | superposition | scalar addition |
| $E = -dV/dl$; uniform $E = \Delta V/d$ | l along the normal | — | work between equipotentials |
| $U = kq_1q_2/r_{12}$ (one term per pair) | | U = 0 far apart | work of assembly |
| $U = qV(\vec r)$; $1\ \text{eV} = 1.6\times10^{-19}$ J | V of the outside sources | | |
| $U = -pE\cos\theta$, $W = pE(\cos\theta_1 - \cos\theta_2)$ | U = 0 at 90° | uniform E | work against the torque |
| $E_{\text{in}} = 0$, $E_{\text{surface}} = \sigma/\varepsilon_0$ | | static charges | free charges settle; Gauss |
| $C = Q/V$, $C_0 = \varepsilon_0A/d$, $C = KC_0$ | A in m², d in m | d² ≪ A | E = σ/ε₀, V = Ed |
| $C = \varepsilon_0A/(d - t + t/K)$ | t ≤ d | slab parallel to the plates | E₀ in air, E₀/K in the slab |
| $1/C_s = \sum 1/C_i$, $C_p = \sum C_i$ | | uncharged at the start | same Q / same V |
| $U = Q^2/2C = \tfrac12CV^2 = \tfrac12QV$, $u = \tfrac12\varepsilon_0E^2$ | CBSE: formula only | | |
| Sharing: $V = C_1V_1/(C_1 + C_2)$, loss $U_1 - U_2$ | | charge conserved | heat and radiation |
| Entrance: battery work QV; metal slab ε₀A/(d − t); side by side C₀(K₁ + K₂)/2; force Q²/2ε₀A | | | |

## Derivations the board expects

1. **Potential of a point charge** (2–3 marks): force on a unit charge, work in a small step with its sign, the
   integral from ∞ to r, the result for either sign of Q (storyboard `sb-point-potential`).
2. **Potential of a dipole** (3 marks): labelled figure, the two distances, the first-order expansion, the axial and
   equatorial cases (storyboard `sb-dipole-potential`).
3. **E = −dV/dl** (2 marks; in the 2026-27 sample paper's Q31(B)): two equipotentials, the work |E|δl, the
   potential difference −dV, the two conclusions (storyboard `sb-field-potential`).
4. **Energy of a dipole in a uniform field** (2–3 marks): torque, work of an outside torque, the zero at 90°,
   U = −p·E, the stable position (storyboard `sb-dipole-energy`).
5. **Parallel-plate capacitor** (3 marks): labelled figure, E = σ/ε₀ between and zero outside, V = Ed,
   C = ε₀A/d, then KC₀ (storyboard `sb-parallel-plate`).
6. **Capacitor with a dielectric slab** (3 marks, the 2026-27 sample paper's Q31(A) style): fields in each region,
   V added over them, C = ε₀A/(d − t + t/K) (storyboard `sb-dielectric-slab`).
7. **Series and parallel combinations** (2 marks each): what is common, what adds (storyboards `sb-series`,
   `sb-parallel`).
8. *Not for CBSE:* the energy stored in a capacitor is formula only. Its derivation is shown once, labelled
   Entrance (storyboard `sb-capacitor-energy`), and asked only in Entrance items.

## Diagrams to draw and label

- Equipotentials of a point charge, of a uniform field, of a dipole and of two equal positive charges, with field
  lines crossing them at right angles.
- A dipole with +q, −q, 2a, O, P, r, θ, r₁ and r₂.
- Two close equipotentials with the normal δl and E.
- A parallel-plate capacitor with ±σ, d and the uniform field; with a slab of thickness t.
- A polarised dielectric slab: molecular dipoles along E₀ and ±σₚ on its faces.
- Series and parallel capacitors with the charges on every plate.

## Graphs to sketch or read

- V and E of a point charge against r (1/r and 1/r²).
- V along the line through two charges, with its zeros.
- U of a dipole against θ (−pE cos θ).

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| V of a point charge; work from infinity; work from A to B by a curved path; signs of ΔV and W | numeric / mcq | foundation / practice |
| V of two charges on a line; points of zero potential; V at the centre of a square of charges | numeric | practice |
| Potential of a short dipole at an angle | numeric | practice |
| E from equipotential planes or from V of a point charge | numeric | practice |
| Charged metal sphere: V inside, on and outside | numeric | practice |
| Pair energy; three charges on a triangle; work to change a separation | numeric | foundation / practice / board |
| Energy gained across ΔV (eV, J); dipole energy and work to turn it; stable orientation | numeric / mcq | foundation / practice |
| C from A and d; Q = CV; C after changing A, d and K; slab in with the battery on or off; a slab of thickness t | numeric | foundation / practice / board |
| Series, parallel and mixed networks: C_eq, Q, V of one capacitor (figures from the capacitor scenes) | numeric | foundation / practice / board |
| Energy stored (three forms); energy after a slab; energy density; charge sharing and the energy lost | numeric | foundation / practice / board |
| Assertion–reason on the sign of V, the dipole's equatorial plane, equipotentials, pair energy, conductors, polar dielectrics, series capacitors | ar | board |
| Derivations in order (point charge, slab capacitor, parallel combination) | order | board |
| 2-, 3- and 5-mark long answers with marks per point (5 marks: slab capacitor with a network; E = −dV/dl with a numerical) | long | board |
| Entrance: metal slab, side-by-side dielectrics, battery work, plate force, the energy derivation | numeric / mcq / order | entrance |

## Labs

- **Discover (`phy12-02.lab.capacitors`, capacitor model):** adapted from Lumen's potential-and-capacitance concept and
  re-checked against the 2026-27 text. Potential mode: one or two point charges with a probe P and a fixed point A,
  equipotentials and field lines; the learner sees V halve and E quarter as P moves out, finds that carrying q₀ round
  an equipotential takes no work, and finds a point where V = 0 although E is not. Capacitor mode: plates, gap,
  dielectric and the battery switch, with C, Q, V, E and the energy stored (as ½CV², a formula). Combinations mode:
  series, parallel, C₁ with C₂ ∥ C₃, and charge sharing with the energy lost. The conducting sphere in a steady
  outside field is a fourth mode labelled Entrance. Every stand-in readout names itself: V, E, W and q₀V when P is
  on a charge; E inside the conductor (0 by the conductor rule, not measured); V, V_A and q₀V for the sphere, which
  are measured from the plane x = 0; the pair energy outside the two-charge arrangement; the energy before sharing
  and the energy lost outside sharing; C₃'s charge and voltage while sharing. Predictions: V as P moves out; V with
  a slab after the battery is disconnected; Q with a slab while it is connected; the voltage across the smallest of
  three capacitors in series. The experiment finds C ∝ A/d.
