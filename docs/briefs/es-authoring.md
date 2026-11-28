# Electrostatics authoring notes (Plan 2C)

This is the platform the XII-1 and XII-2 authors build on. Read it together with [author-brief.md](author-brief.md),
and see [em-authoring.md](em-authoring.md) for the shared conventions.

## Conventions

- SI units. Axes are right-handed, with +z out of the page. Angles in the em-sim functions are radians; figure params
  are degrees, measured anticlockwise from +x.
- Constants come from `fact()`: `k` = 9 × 10⁹ and `eps0` = 8.854 × 10⁻¹².
  - They differ by about 0.13% (4πkε₀ ≈ 1.001), so a question states which it uses.
  - A `verify` passes the matching `constant: 'k' | 'eps0'` to em-sim, or its 1e-4 agreement fails.
- Every prompt states the signs and directions it depends on, and the medium (vacuum or air) when that matters.
- Charge signs in a figure come from params, never from the label text: a question may ask for the sign.

## `@centum/em-sim` electrostatics (independent checks for `verify`)

**Point charges** (`{ q, at: Vec3 }[]`):
- `fieldOfCharges(charges, point, { constant? = 'k' })`: the field points away from positive charges.
- `potentialOfCharges(charges, point, { constant? })`: zero at infinity.
- `forceOnCharge(charges, index, { constant? })`, also exported as `coulombForce`: the net force on `charges[index]`.
  It throws when two charges coincide.

**Distributions** (sums of point elements):
- `fieldOfRing({ Q, R, x, constant? = 'k' })`: the ring lies in the plane x = 0 and the point is on its axis.
- `fieldOfLine({ lambda, d, length?, constant? = 'eps0' })`: the line runs along z. With `length` it is finite and
  the point is on its bisector.
- `fieldOfSheet({ sigma, side?, x, constant? = 'eps0' })`: with no `side`, the sheet is infinite and the field is
  σ/2ε₀.
- `fieldOfShell({ Q, R, r, constant? = 'k' })`: the field is 0 inside, to within 1e-6.

**Gauss:**
- `gaussFlux(field, 'sphere' | 'cylinder' | 'box', dims)` gives the outward flux. It is q/ε₀ for an `'eps0'` field
  and 4πkq for a `'k'` field.

**Dipole:**
- `dipole({ q, d, E, angle })` returns `{ p, force, torque, energy }`.
  - E points along +x, and `angle` is measured anticlockwise from E.
  - The torque has size pE sin θ and points into the page for 0 < θ < π.
  - The energy is −pE cos θ.

**Capacitors:**
- `capacitorNetwork({ nodes, capacitors: { a, b, C }[], sources: { a, b, V }[] })` returns
  `{ charges, voltages, potentials, sourceCharges, energy }`.
  - `charges[i]` is the charge on capacitor i's `a` plate.
  - In a part with a source, the source's reference node is earthed.
- `chargeSharing({ C1, V1, C2, V2, opposite? })` returns `{ V, Q1, Q2, energyBefore, energyAfter, energyLost }`.
- `parallelPlate({ A, d, slab?: { t, K }, K? })` returns `{ C, fieldGap(Q), fieldSlab(Q) }`.
  - `slab.K = Infinity` is a metal slab.
- `insertDielectric({ A, d, V, slab?, K?, battery: 'connected' | 'disconnected' })` returns `{ before, after }`, each
  `{ C, Q, V, U }`.

## Figures

### `ChargeFigure` (`type: 'charges'`)

The frame is 320 × 240. Charges are always drawn.

**Signs:** params `s1`…`s4` give each charge's sign: 1 is +, −1 is −, and 0 (the default) shows none.

**Shared label keys:**
- `E` draws an arrow at P along `Eangle`.
- `F` draws an arrow on charge number `on`, along `Fangle`.
- Points, dimensions and arrows are drawn only when they are labelled.
- The drawer never computes a resultant, so set the angles yourself.

**Scenes:**

| Scene | Label keys | Notes |
|---|---|---|
| `line` | `q1, q2, q3, d12, d23, P, r, E, F` | Params:<br>• `n` is 2 or 3<br>• `d12` and `d23` set the gaps<br>• `p` is P's distance from q1, and `py` is P's height<br>• `rFrom` is the charge the `r` arrow starts from |
| `triangle` | `q1, q2, q3, a, P, E, F` | An equilateral triangle: q1 at the top, q2 bottom left, q3 bottom right. P is the centroid. |
| `square` | `q1, q2, q3, q4, a, P, E, F` | Corners run clockwise from the top left. P is the centre. |
| `dipole` | `q1, q2, d, O, P, r, p, E, E0, theta, F1, F2` | q1 = −q and q2 = +q. Params:<br>• `tilt` sets the axis angle<br>• P is on the axis, or on the perpendicular bisector with `equatorial: 1`<br>• `E0` draws a uniform field to the right<br>• `F1` and `F2` are the forces in that field |

### New circuit scenes (`CircuitFigure`)

| Scene | Label keys | Notes |
|---|---|---|
| `cap-series` | `C1, C2, C3, E` | param `n` is 2 or 3 |
| `cap-parallel` | `C1, C2, C3, E` | param `n` is 2 or 3 |
| `cap-mixed` | `C1, C2, C3, E` | C1 in series with C2 ∥ C3 |
| `cap-battery` | `C, E, S, K, V` | Battery, switch S and one capacitor.<br>• `closed` is 1 or 0.<br>• `K` draws a dielectric slab, and `V` a voltage span, only when labelled. |

Never label the quantity a question asks for. The harness compares pF and pC labels in the answer's unit.

## Labs

None of these labs supports dragging. Each has a `labels` layer.

### `efield` (XII-1)

**State:**
- charges: `q1`, `q2`, `q3` (µC) and `sep` (cm);
- the point P: `px`, `py` (cm), with q₃ sitting at P;
- the dipole in a field: `dipoleCharge`, `dipoleLength`, `theta` (deg) and `fieldE` (N/C);
- flux: `area` and `tilt`;
- Gauss: `gaussR`;
- line, sheet and shell: `amount` and `dist`;
- a charge between plates: `speed` and `progress`.

**Params:**
- `source`: line, sheet or shell;
- `particle`: electron or proton.

**Outputs** (main ones):
- `force12`, `interaction`;
- `netForce`, `netAngle`, `noNetForce`;
- `field`, `fieldAngle`, `noField`, `tooClose`;
- `isDipole`, `pairMoment`, `fieldAlongP`;
- the dipole in a field: `dipoleP`, `torque`, `energy`, `dipoleNetForce` (always 0);
- `flux`, `projectedArea`;
- `qEnclosed`, `gaussFlux`, `avgField`;
- `appField`, `insideShell`;
- plates: `accel`, `hitsPlate`, `hitX`, `exitDeflection`, `exitAngle`;
- `electrons12` (quantisation, which is NCERT-only).

**Layers:** charges, lines, arrows, probe, forces, gauss, dipole, flux, sources, plates.

**Stand-ins**, which need `unavailable` rules:
- `fieldAngle` and `fieldAlongP` when `noField` = 1;
- `netAngle` when `noNetForce` = 1;
- the field, forces and angles when `tooClose` = 1;
- `pairMoment`, `pDirection` and `fieldAlongP` when `isDipole` = 0;
- `hitX` when `hitsPlate` = 0, and `exitAngle` when `hitsPlate` = 1.

These zeros are real physics, not stand-ins:
- `appField` inside the shell;
- `dipoleNetForce`;
- `gaussFlux` with no charge enclosed.

**Scope:** the `plates` view (sideways deflection) is **not in the reprint**. Leave it out, or tag it Entrance.

### `capacitor` (XII-2)

**State:**
- point charges: `q1`, `q2` (nC), `separation`, and the probe at `px`, `py`;
- one capacitor: `area`, `gap` (mm), `k`, `voltage`, `battery`;
- networks: `c1`, `c2`, `c3` (µF).

**Params:**
- `arrangement`: one, two or shell;
- `network`: series, parallel, mixed or share.

**Outputs:**
- the field around point charges: `potential`, `field`, `work`, `testEnergy`, `pairEnergy`, `inside`, `tooClose`;
- one capacitor: `capacitance`, `airCapacitance` (pF), `plateCharge` (nC), `plateVoltage`, `plateField` (kV/m),
  `plateEnergy` (µJ), `connected`;
- networks:
  - `ceq`, `netCharge`;
  - `capQ1`, `capQ2`, `capQ3`, `capV1`, `capV2`, `capV3`;
  - `netEnergy`, `energyBefore`, `energyLost`.

**Layers:** field, equipotentials, fieldLines, probe, plates, network.

**Stand-ins:**
- `tooClose`;
- `inside` means the field is 0 by the conductor rule, not by measurement: word it so;
- `pairEnergy` unless `arrangement` = 1;
- `energyBefore` and `energyLost` unless `network` = 3 (share);
- `capQ3` and `capV3` when `network` = 3;
- for `arrangement` = 2, V is measured from the plane x = 0, not from infinity.

**Scope:**
- The `shell` arrangement (a conductor in a uniform field, 3E₀) goes beyond §2.9. Leave it out, or tag it Entrance.
- Charge sharing and its energy loss are in the reprint.
- The energy stored in a capacitor is **formula only** for CBSE.
