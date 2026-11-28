# Magnetism, induction and AC authoring notes (Plan 2B)

This is the platform the XII-4 to XII-7 authors build on. Read it together with
[author-brief.md](author-brief.md). The [optics notes](optics-authoring.md) show the same patterns for 2A.

## Conventions

- SI units; angles in **radians** everywhere in `@centum/em-sim`. A generator that passes degrees gets a silently
  wrong answer.
- Axes are right-handed (x × y = z). With x to the right and y up the page, +z is **out of the page** (⊙).
- Every prompt states the directions it depends on: field, current and velocity, using ⊗ for into the page and ⊙ for
  out of it. Direction answers use fixed choices (into or out of the page, ±x and so on).
- Constants come from `fact()`: `mu0`, `e`, `me`, `mp` (1.7 × 10⁻²⁷ kg), `eps0` and `c`.
  - A deuteron is taken as 2mₚ, and an alpha particle as 4mₚ with charge 2e.
  - Questions still print the masses they use.

## `@centum/em-sim`: the independent check for `verify`

Every function solves its quantity numerically, never with the textbook formula. Use it in `verify`, and generate
with the formula.

**Fields** (numerical Biot–Savart integration):
- `fieldOfLoop({ I, R, x })` returns a `Vec3`.
  - The loop lies in the plane x = 0, with its axis along x.
  - With I > 0, the current runs anticlockwise seen from +x, so B points along +x.
- `fieldOfWire({ I, d, length? })` returns a `Vec3`.
  - The wire lies on the z axis, with I > 0 along +z. The field point is [d, 0, 0], where B points along +y.
  - With `length`, the wire runs from −L/2 to L/2, and the point is on its perpendicular bisector.
- `fieldOfSolenoid({ n, I, length, radius, x })`: stacked loops along the x axis. For entrance items and the
  qualitative check only.

**Charges and forces:**
- `forceOnCharge({ q, v, E?, B })` gives q(E + v × B), with q signed.
- `traceCharge({ q, m, v0, B, E?, r0?, t, steps })` traces the motion by RK4.
  - `measureOrbit(trace, B)` then gives `{ radius, centre, period, pitch, sense }`.
  - The trace must cover at least one full turn.
  - `sense` is as seen with B out of the page: a positive charge goes clockwise.
- `forceBetweenWires({ I1, I2, d, length })` returns `{ F, magnitude, perLength, attractive }`.
  - Wire 2 is at x = d, and F is the force on wire 2.
- `torqueOnLoop({ I, N, A, B, angle })` returns `{ torque, magnitude, moment, momentMagnitude, energy }`.
  - `angle` is in radians, between B (along +z) and the coil's normal.

**Meters:**
- `galvanometer({ G, Ig })` gives `.toAmmeter(I)` → `{ shunt, resistance }` and `.toVoltmeter(V)` →
  `{ series, resistance }`.
- Both are found by DC solves in circuit-sim.
- Both throw an error when I ≤ Ig, or when V ≤ Ig·G.

**Induction:**
- `emfFromFlux(phi, t, h?)` gives emf = −dΦ/dt.
  - Pass NΦ for a coil.
  - A rising flux gives a negative emf; a steady flux gives exactly 0.
- `motionalEmf({ B, l, v })` returns `{ emf, magnitude, rodCurrent }`, worked out from the circuit's change of flux.

**AC:**
- `acSeries({ R?, L?, C?, Vrms, f })` returns `{ Z, Irms, Ipeak, phase, powerFactor, power, VR, VL, VC, XL, XC }`.
  - `phase` is the angle by which the voltage leads the current: +π/2 for pure L, −π/2 for pure C.
  - It throws an error for a C at f = 0 ("blocks").
- `resonance({ L, C, R })` returns `{ f0, omega0, Q, bandwidth (Hz), omegaBandwidth (rad/s), f1, f2 }`.
  - The CBSE material quotes 2Δω in rad/s.
- `transformer({ Np, Ns, Vp, Ip? })` returns `{ Vs, Is?, ratio, kind, power? }`. It is ideal and uses rms values.

## New circuit scenes (`CircuitFigure`) and their label keys

| Scene | Label keys |
|---|---|
| `ac-r` | `V, R, I` |
| `ac-l` | `V, L, I` |
| `ac-c` | `V, C, I` |
| `lcr-series` | `V, R, L, C, I` |
| `transformer` | `Vp, Np, Ns, Vs, Ip, Is, R` |
| `galvanometer-shunt` | `G, S, I, Ig, Is` |
| `galvanometer-series` | `G, R, V, Ig` |

- These scenes take no params.
- Elements are always drawn. Arrows (`I`, `Ig`, `Is`, `Ip`) and spans appear only when they are labelled.
- Transformer coils are drawn alike, so the drawing never reveals step-up or step-down.
- Labels have about 45–60 px of room: write "220 V", not "Vs = 220 V".
- Never label the quantity asked for. The harness rejects a figure that reveals the answer.

## Labs

None of these labs supports dragging. Each has a `labels` layer, which adds the numbers.

**Stand-in outputs:** a readout of a stand-in output must carry an `unavailable` rule naming the condition. For
example:

```
unavailable: [{ when: { type: 'compare', quantity: 'moving', op: 'eq', value: 0 }, text: 'none: the magnet is still' }]
```

The rule lives on the lab quantity (see `content/src/phy12-09/lab.ts`). Never show a stand-in as a measured 0.

### `lorentz` (XII-4)

**State:**
- `speed` (km/s), `field` (mT), `pitchAngle` (rad);
- `turn` (the play clock), `efield` (kV/m);
- `current`, `fieldT`, `length` (cm), `angle` (rad);
- `current2`, `separation` (cm);
- `turns`, `coilArea` (cm²);
- `meterCurrent` (µA);
- `distance` (cm), `axial` (cm);
- the cyclotron variables.

**Params:**
- `particle`: proton, electron or alpha;
- `fieldDirection`: into or out;
- `sense`: same or opposite;
- `source`: element, wire, loop, solenoid or toroid;
- `flow`: forward or reverse.

**Outputs (main ones):**
- `force`, `radius` (cm), `period` (µs), `pitch` (cm), `sense`;
- `electricForce`, `magneticForce`, `selectorSpeed`;
- `wireForce`, `wireForceDir`;
- `forcePerLength`, `forceE7`, `attract`;
- `moment`, `torque`, `equilibrium`;
- `deflection`, `offScale`, `sensitivity`;
- `sourceField` (µT), `fieldDir`, `centreField`, `turnsPerMetre`, `lineIntegral`, `enclosed`, `region`.

Direction codes: 0 none, 1 out, 2 into, 3 anticlockwise, 4 clockwise, 5 right, 6 left.

**Layers:** orbit, helix, selector, cyclotron, wire, parallel, torque, galvanometer, source.

**Stand-ins:**
- `lineIntegral` and `enclosed` mean nothing unless `source` is 1 (wire) or 4 (toroid).
- `deflection` is clamped when `offScale` = 1.
- `period` and `frequency` are still reported when `sense` = 0 (nothing circles).
- `centreField` applies only to the loop (2), and `turnsPerMetre` only to the solenoid (3).

**Scope:**
- Charge motion in B (orbit, helix) is **Entrance**.
- The cyclotron and the toroid are in neither the reprint nor CBSE: leave them out, or tag them Entrance.
- The solenoid is qualitative for CBSE.

### `magmatter` (XII-5)

**State:**
- `r` (cm) and `theta` (rad);
- `tilt` and `cycle`.

**Params:**
- `probe`: axis or equator;
- `place`, `material` and `core`;
- `moment`, `field` (mT), `current` and `temperature` (K).

**Outputs:**
- `bAxis`, `bEquator`, `bProbe` (µT), `ratio`, `netFlux` (always 0, for Gauss's law);
- `torque`, `energy`, `work`, `period`, `equilibrium`;
- `chi`, `muR`, `magnetisation`, `bInside`, `kind` (0 dia, 1 para, 2 ferro), `curieTemp`, `hasCurie`, `pull`;
- the Earth and hysteresis outputs.

**Layers:** dipole, gauss, torque, earth, material, loop, compare.

**Stand-ins:**
- `curieTemp` when `hasCurie` = 0;
- `declination` at the pole (`compass` = 0);
- `chi` and `muR` for a ferromagnet at `current` = 0 show the initial value.

**Scope and data:**
- The Earth's field (`earth`) and hysteresis (`loop`, `compare`) are **not in the 2026-27 reprint**. Leave those
  layers out.
- The Earth places, the hysteresis cores and the χ values are illustrative model data: do not quote them in
  questions.
- The dipole field and the torque on a magnet are **qualitative** for CBSE.

### `induction` (XII-6)

**State:** `d` (cm, magnet to coil), `rodX` (m), `current` (A), `t` (s).

**Params:**
- `turns`, `area` (cm²), `field` (T), `tilt` (deg);
- `pole`, `motion`, `magnetSpeed`;
- `rodLength`, `rodVelocity`, `resistance`;
- `plate`: solid, slotted or plastic;
- `solTurns`, `solLength`, `solArea`, `rampRate`, `spin`.

**Outputs:**
- flux: `fluxPerTurn`, `linkage`;
- magnet and coil: `magnetEmf`, `coilCurrent`, `circulation`, `facePole`, `push`, `moving`;
- rod on rails: `motionalEmf`, `rodCurrent`, `rodForce`, `pushPower`, `heatPower`, `rodSense`, `topPositive`;
- eddy currents: `eddyDamping`, `eddyStrength`;
- inductance:
  - `inductance`, `backEmf`, `energy`, `changing`;
  - `mutual`, `secondaryEmf`;
- generator: `omega`, `genEmf`, `peakEmf`.

**Layers:** field, magnet, rails, pendulum, solenoid, secondary, generator, graphs.

**Stand-ins:**
- the magnet emfs and `coilCurrent` when `moving` = 0;
- the rod's emf, current, force and powers when `rodSense` = 0;
- `backEmf`, `currentRate` and `secondaryEmf` when `changing` = 0.

**Scope:**
- Motional emf is Entrance plus NCERT, and taught.
- The eddy-current pendulum is **Entrance**.
- CBSE teaches the AC generator in **Ch 7**: use the generator view in XII-7's lab, or tag it accordingly here.

### `accircuit` (XII-7)

**State:**
- `vrms`, `freq` (Hz, 10 or more);
- `resistance`, `inductance` (mH), `capacitance` (µF);
- `np`, `ns`;
- the wave variables (the XII-8 views).

**Params:** `circuit` is R, L, C or LCR. **The default is L**; a lab spec should set it.

**Outputs:**
- `vpeak`, `omega`, `xl`, `xc`, `z`, `phase` (voltage leads current), `lagLead`;
- `irms`, `ipeak`, `vr`, `vl`, `vc`;
- `power`, `powerFactor`, `wattless`;
- `f0`, `q`, `bandwidth`, `atResonance`;
- the instantaneous `v`, `i` and `p`;
- the transformer outputs: `turnsRatio`, `vs`, `is`, `ip`, `stepUp`, `lineCurrent`, `lineLoss`, `lineOverloaded`;
- the LC outputs (`lc*`) and the displacement-current outputs.

**Layers:** circuit, phasors, traces, power, resonance, transformer, lc, capacitor, wave, spectrum.

**Stand-ins:**
- the voltage across an absent element:
  - `vr` when `circuit` is 1 or 2;
  - `vl` when it is 0 or 2;
  - `vc` when it is 0 or 1;
- `xl`, `xc`, `f0`, `q` and `bandwidth` outside the circuits that have those elements;
- `lineLoss` is capped when `lineOverloaded` = 1.

f = 0 cannot be reached. A power of 0 for pure L or C is genuine physics: the current is wattless.

**Scope:**
- LCR is **phasors only** for CBSE.
- LC oscillations are **JEE Advanced**.
- The AC generator is taught here for CBSE.
