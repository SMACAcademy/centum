# Chapter map: Physics Class XII, chapter 4, Moving Charges and Magnetism (`phy12-04`)

These are plain curriculum facts (master prompt §5.2). The source text is not quoted. Scope comes from content-plan
§3.2 row 4 and plan 2B's Global Constraints:
- the straight solenoid is **qualitative** for CBSE, with no CBSE numerical;
- charge motion in a magnetic field (reprint 4.3: radius, period, helix) is NCERT-only for CBSE but core for JEE and
  NEET, so it is tagged **Entrance** and never reaches a CBSE level;
- the 2026-27 reprint has no cyclotron section (the introduction and summary only name it), no toroid and no velocity
  selector as a device. They are left out; crossed E and B appear only as the Lorentz force of the CBSE line.

## Concepts

| id | Title | Builds on | Exams | Depth | Marks typically |
|---|---|---|---|---|---|
| `magnetic-field` | Magnetic field, Oersted’s experiment, ⊙ and ⊗ (4.1, 4.2.1) | Class 10 magnetic effects | cbse12, jee-main, jee-adv, neet | full | 1–2 |
| `lorentz-force` | F = q(E + v × B), direction, no work, the tesla (4.2.2) | `magnetic-field` | all | full | 1–2 |
| `force-on-conductor` | F = I l × B (4.2.3) | `lorentz-force` | all | full | 1–2 |
| `charge-motion` | Circle, period, helix in uniform B (4.3) **Entrance** | `lorentz-force` | jee-main, jee-adv, neet | full | — |
| `biot-savart` | Biot–Savart law; comparison with Coulomb (4.4) | `magnetic-field` | all | full | 1–2 |
| `circular-loop` | Field on the axis and at the centre of a loop (4.5) | `biot-savart` | all | derivation-required | 3–5 |
| `ampere-law` | Ampère’s circuital law; long straight wire (4.6) | `biot-savart` | all | derivation-required | 2–3 |
| `solenoid` | Straight solenoid (4.7) | `circular-loop`, `ampere-law` | all (CBSE qualitative; B = μ₀nI Entrance) | qualitative | 1–2 |
| `parallel-currents` | Force between parallel currents; the ampere (4.8) | `ampere-law`, `force-on-conductor` | all | derivation-required | 2–3 |
| `torque-loop` | Torque on a loop, τ = m × B, equilibrium (4.9.1) | `force-on-conductor` | all | derivation-required | 2–3 |
| `magnetic-dipole` | m = NIA; loop as a dipole, far fields (4.9.2) | `circular-loop`, `torque-loop` | all | full | 2–3 |
| `galvanometer` | Moving coil galvanometer, sensitivities, ammeter and voltmeter (4.10) | `torque-loop` | all | full | 2–5 |

**Misconceptions to target:**
- the magnetic force along v or along B; B × v for v × B; the sign of an electron ignored;
- a magnetic force can do work; a charge at rest feels a magnetic force;
- cos θ for sin θ; lengths in cm and fields in mT used as m and T;
- μ₀I/2r for a wire and μ₀I/2πR for a loop; 1/r² for a long wire; (R² + x²) to the power 1;
- the field of a wire radial or along the current; fields of two wires added when they oppose;
- currents outside an Amperian loop counted; a strong field outside a solenoid;
- like currents repel; the ampere as 1 N per metre;
- θ taken from the plane of the coil; the antiparallel coil stable; no net force means no torque;
- the shunt in series or upside down; G forgotten (or added) in the voltmeter resistor;
- (Entrance) a faster charge takes longer per turn; a charge follows the field lines; v sin θ in the pitch.

## Formula sheet

| Formula | Symbols and units | Valid when | Why it works |
|---|---|---|---|
| $\vec F = q(\vec E + \vec v\times\vec B)$, $F_B = qvB\sin\theta$ | N; θ between v and B | any charge | the magnetic part is ⊥ v: no work |
| $v = E/B$ | m/s | crossed E, B, v | qE balances qvB |
| $\vec F = I\vec l\times\vec B$ | l in m | straight wire, uniform B | sum over drifting charges |
| $r = mv/qB$, $T = 2\pi m/qB$, $p = v\cos\theta\,T$ (Entrance) | | uniform B | qvB = mv²/r |
| $d\vec B = \dfrac{\mu_0}{4\pi}\dfrac{I\,d\vec l\times\vec r}{r^3}$ | μ₀/4π = 10⁻⁷ T m/A | steady current | each element adds its field |
| $B = \dfrac{\mu_0 N I R^2}{2(R^2 + x^2)^{3/2}}$, $B_0 = \dfrac{\mu_0 NI}{2R}$ | | on the axis of a loop | perpendicular parts cancel |
| $\oint\vec B\cdot d\vec l = \mu_0 I_e$; $B = \dfrac{\mu_0 I}{2\pi r}$ | | steady currents; long wire | symmetry of the wire |
| $B = \mu_0 nI$ (Entrance) | n per metre | inside a long solenoid | Ampère round a rectangle |
| $f = \dfrac{\mu_0 I_1 I_2}{2\pi d}$ | N/m | long parallel wires | one wire’s field on the other |
| $\vec\tau = \vec m\times\vec B$, $\tau = NIAB\sin\theta$, $m = NIA$ | θ from the normal | plane coil, uniform B | a couple |
| $B = \dfrac{\mu_0}{4\pi}\dfrac{2m}{x^3}$ (axis), $\dfrac{\mu_0}{4\pi}\dfrac{m}{x^3}$ (plane) | | x ≫ R | far limit of the loop’s field |
| $k\phi = NIAB$, $\phi/I = NAB/k$, $\phi/V = NAB/kR$ | k in N m/rad | radial field | spring balances the torque |
| $S = \dfrac{I_gG}{I - I_g}$ (parallel), $R = \dfrac{V}{I_g} - G$ (series) | Ω | full scale | same p.d.; same current |

## Derivations the board expects

1. **Field on the axis of a circular loop** (3–5 marks): figure; dB from Biot–Savart with dl ⊥ r; perpendicular parts
   cancel in pairs; dB cos φ; sum 2πR; centre value; thumb rule.
2. **Field of a long straight wire from Ampère’s law** (2 marks): symmetry; circle; B · 2πr = μ₀I.
3. **Force between parallel currents** (2 marks): field of one wire at the other; I l × B; direction; per metre; the
   ampere.
4. **Torque on a rectangular loop** (3 marks): figure; BC and DA cancel; AB and CD form a couple; arm a sin θ;
   τ = m × B.
5. **Conversion of a galvanometer** (2–3 marks): IgG = (I − Ig)S; V = Ig(G + R).
6. (Entrance) **Solenoid from Ampère’s law**: the rectangular loop gives B = μ₀nI.

## Diagrams to draw and label

- Field lines of a straight current (⊙ and ⊗), of a loop seen side-on, and of a solenoid (N and S ends).
- Two parallel wires with the field of one at the other and the pair of forces.
- A rectangular loop in B with its normal at θ, the forces on its sides and the arm.
- The moving coil galvanometer (coil, curved poles, soft-iron core, radial field, spring, scale); the ammeter and
  voltmeter circuits.

## Question patterns (original pattern twins only)

| Pattern | Kind | Stage |
|---|---|---|
| Force on a moving charge; its direction (fixed choices, ⊙/⊗ stated) | numeric / mcq | foundation |
| Speed undeflected in crossed E and B | numeric | practice |
| Force on a wire; its direction; current to support a rod | numeric / mcq | foundation / practice |
| Field of an element, a long wire, two wires, a loop’s centre and axis, distance where the axial field falls | numeric / mcq | foundation / practice / board |
| Force between parallel wires; net force from two neighbours | numeric | foundation / board |
| Torque (angle from the normal or the plane), moment, dipole far field | numeric | foundation / practice |
| Galvanometer deflection, shunt, series resistor, ammeter resistance, change of voltmeter range | numeric | foundation / practice / board |
| Assertion–reason on no work, sign of charge, Biot–Savart angle, loops, solenoid, parallel currents, couples, monopoles, sensitivities | ar | board |
| Derivations in order (loop axis, torque, parallel currents) | order | board |
| 2-, 3- and 5-mark long answers with marks per point | long | board |
| Entrance: radius, period, frequency, helix, accelerated charge, sense of turning, solenoid B = μ₀nI | numeric / mcq / ar / long | entrance |

## Labs

- **Discover (`phy12-04.lab.lorentz`, lorentz model):** a charge in E and B (the default view), the force on a wire,
  parallel currents, the torque on a coil, the galvanometer, and the fields of an element, a wire, a loop and a
  solenoid. The learner predicts how a longer wire, wider-spaced wires and more turns change the force and the
  sensitivity, finds F = BIL sin θ from an angle table, sets a wire for half a newton, sets the 1946 ampere and
  winds a 1° per µA meter. The circling-charge and helix views, one prediction and one challenge are labelled
  Entrance. The cyclotron view and the toroid source of the model are not used (not in the 2026-27 text).
