import {
  capacitorNetwork,
  chargeSharing,
  coulombForce,
  dipole,
  fieldOfCharges,
  fieldOfLine,
  fieldOfSheet,
  fieldOfShell,
  gaussFlux,
  parallelPlate,
  potentialOfCharges,
  surfaceFlux,
  traceCharge,
  type PointCharge,
  type Vec3,
} from '@centum/em-sim';
import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { capacitorModel, CAP_NETWORK_ORDER, CAP_POINT_A, type CapacitorParams, type CapacitorState, type CapNetwork } from './capacitor';
import { EF_PLATE_GAP, EF_PLATE_LENGTH, EF_SHELL_RADIUS, efieldModel, type EfieldParams, type EfieldParticle, type EfieldSource, type EfieldState } from './efield';

/**
 * The XII-1 and XII-2 lab models against @centum/em-sim (plan 2C follow-up 5). Over a grid of settings, every output
 * the labs show as physics is worked again by em-sim's own routes: superposition and r × F sums, numerical surface
 * integrals for flux, sums over point elements for the line, sheet and shell, RK4 for the charge between the
 * plates, nodal solves for capacitor networks and the plates' field region by region for C.
 *
 * Skipped, as the models' flags mark them stand-ins: anything at P when `tooClose`; the field and force directions
 * when `noField` or `noNetForce`; q_enc and the Gauss flux when `onSphere`; the field inside the conductor
 * (`inside`); C₃'s charge and voltage while sharing (`network` = share); the shift and exit angle when `hitsPlate`.
 * Also skipped: the shell's field exactly on the shell (the lab marks it, and em-sim refuses the point), and the
 * capacitor lab's sphere in an outside field, which em-sim has no route for.
 */

const UC = 1e-6;
const NC = 1e-9;
const UF = 1e-6;
const CM = 0.01;
const MM = 0.001;
const DEG = Math.PI / 180;

/** |a − b| within `rel` of `scale` (default the larger of the two sizes). */
function close(a: number, b: number, rel: number, scale = Math.max(Math.abs(a), Math.abs(b))) {
  return Math.abs(a - b) <= rel * scale + 1e-300;
}
function expectClose(label: string, model: number, emSim: number, rel: number, scale?: number) {
  expect(close(model, emSim, rel, scale), `${label}: model ${model}, em-sim ${emSim}`).toBe(true);
}

/** Two directions in degrees agree to within `tol` degrees, 180° and −180° being the same direction. */
function expectSameAngle(label: string, model: number, emSim: number, tol = 1e-6) {
  const diff = Math.abs(((((model - emSim) % 360) + 540) % 360) - 180);
  expect(diff <= tol, `${label}: model ${model}°, em-sim ${emSim}°`).toBe(true);
}

/** Every combination of the listed values. */
function grid<T extends Record<string, readonly unknown[]>>(axes: T): { [K in keyof T]: T[K][number] }[] {
  return Object.entries(axes).reduce<Record<string, unknown>[]>((rows, [key, values]) => rows.flatMap((row) => values.map((v) => ({ ...row, [key]: v }))), [{}]) as never;
}

describe('efield model against em-sim', () => {
  const P0: EfieldParams = efieldModel.defaultParams;
  const base = efieldModel.initialize(P0);
  const derive = (over: Partial<EfieldState>, params: EfieldParams = P0) => efieldModel.derive({ ...base, ...over }, params);

  it('the field at P and the forces on q₃: superposition and Coulomb forces', () => {
    let checked = 0;
    for (const g of grid({ q1: [-4, 0, 3], q2: [-3, 0, 2, 5], q3: [-5, 0, 2], sep: [4, 10, 20], at: [[0, 8], [5, 0], [-2, 0], [12, -7], [-25, 20], [0, 0]] as const })) {
      const [px, py] = g.at;
      const r = derive({ q1: g.q1, q2: g.q2, q3: g.q3, sep: g.sep, px, py });
      if (r.tooClose) continue;
      const a: Vec3 = [(-g.sep / 2) * CM, 0, 0];
      const b: Vec3 = [(g.sep / 2) * CM, 0, 0];
      const P: Vec3 = [px * CM, py * CM, 0];
      const sources: PointCharge[] = [
        { q: g.q1 * UC, at: a },
        { q: g.q2 * UC, at: b },
      ].filter((c) => c.q !== 0);
      const E = sources.length ? fieldOfCharges(sources, P, { constant: 'k' }) : ([0, 0, 0] as Vec3);
      // The scale: the sum of the parts' sizes, so a field that cancels is compared to what cancelled.
      const parts = sources.reduce((s, c) => s + Math.hypot(...fieldOfCharges([c], P, { constant: 'k' })), 0);
      const label = JSON.stringify(g);
      expectClose(`${label} fieldX`, r.fieldX, E[0], 1e-9, parts);
      expectClose(`${label} fieldY`, r.fieldY, E[1], 1e-9, parts);
      expectClose(`${label} field`, r.field, Math.hypot(E[0], E[1]), 1e-9, parts);
      if (!r.noField) expectSameAngle(`${label} fieldAngle`, r.fieldAngle, Math.atan2(E[1], E[0]) / DEG);
      expect(r.noField, `${label} noField`).toBe(Math.hypot(E[0], E[1]) <= 1e-9 * parts ? 1 : 0);

      if (sources.length === 2) expectClose(`${label} force12`, r.force12, Math.hypot(...coulombForce(sources, 0)), 1e-9);
      if (g.q3 !== 0) {
        const all: PointCharge[] = [...sources, { q: g.q3 * UC, at: P }];
        const F = coulombForce(all, all.length - 1);
        expectClose(`${label} netX`, r.netX, F[0], 1e-9, Math.abs(g.q3 * UC) * parts);
        expectClose(`${label} netY`, r.netY, F[1], 1e-9, Math.abs(g.q3 * UC) * parts);
        if (!r.noNetForce) expectSameAngle(`${label} netAngle`, r.netAngle, Math.atan2(F[1], F[0]) / DEG);
        if (g.q1 !== 0) expectClose(`${label} f31`, r.f31, Math.hypot(...coulombForce([{ q: g.q1 * UC, at: a }, { q: g.q3 * UC, at: P }], 1)), 1e-9);
        if (g.q2 !== 0) expectClose(`${label} f32`, r.f32, Math.hypot(...coulombForce([{ q: g.q2 * UC, at: b }, { q: g.q3 * UC, at: P }], 1)), 1e-9);
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(500);
  });

  it('the dipole in a uniform field: torque from Σ r × F (into the page for 0 < θ < 180°), energy and net force', () => {
    for (const g of grid({ dipoleCharge: [0.5, 2, 10], dipoleLength: [0.5, 3, 10], theta: [0, 30, 90, 135, 180], fieldE: [0, 1000, 60000] })) {
      const r = derive(g);
      const out = dipole({ q: g.dipoleCharge * UC, d: g.dipoleLength * CM, E: g.fieldE, angle: g.theta * DEG });
      const pE = Math.hypot(...out.p) * g.fieldE;
      const label = JSON.stringify(g);
      expectClose(`${label} dipoleP`, r.dipoleP, Math.hypot(...out.p), 1e-12);
      // The model's torque is a size; em-sim's points along −z (into the page) for 0 < θ < 180°.
      expectClose(`${label} torque`, r.torque, -out.torque[2], 1e-9, pE);
      expectClose(`${label} energy`, r.energy, out.energy, 1e-9, pE);
      expectClose(`${label} dipoleNetForce`, r.dipoleNetForce, Math.hypot(...out.force), 1e-9, g.dipoleCharge * UC * g.fieldE);
    }
    const right = dipole({ q: 2 * UC, d: 3 * CM, E: 1000, angle: 90 * DEG });
    expectClose('maxTorque', derive({ dipoleCharge: 2, dipoleLength: 3, fieldE: 1000, theta: 30 }).maxTorque, Math.hypot(...right.torque), 1e-9);
  });

  it('the flux through a flat surface: em-sim surfaceFlux of the uniform field over the card', () => {
    for (const g of grid({ fieldE: [0, 500, 20000, 100000], area: [10, 75, 400], tilt: [0, 30, 60, 90, 120, 180] })) {
      const r = derive(g);
      const side = Math.sqrt(g.area) * CM;
      const E: Vec3 = [g.fieldE * Math.sin(g.tilt * DEG), 0, g.fieldE * Math.cos(g.tilt * DEG)];
      const flux = surfaceFlux(() => E, 'rectangle', { normal: [0, 0, 1], width: side, height: side });
      expectClose(`${JSON.stringify(g)} flux`, r.flux, flux, 1e-9, g.fieldE * g.area * CM * CM);
    }
  });

  it('Gauss: q_enc and the flux out of the sphere round q₁ match em-sim’s surface integral, unless a charge is on it', () => {
    let checked = 0;
    for (const g of grid({ q1: [-4, 0, 3], q2: [-3, 6], q3: [0, 2], sep: [4, 20], at: [[0, 8], [-2, 0], [15, -10]] as const, gaussR: [3, 5, 12, 30] })) {
      const [px, py] = g.at;
      const r = derive({ q1: g.q1, q2: g.q2, q3: g.q3, sep: g.sep, px, py, gaussR: g.gaussR });
      if (r.onSphere) continue;
      const centre: Vec3 = [(-g.sep / 2) * CM, 0, 0];
      const all: PointCharge[] = [
        { q: g.q1 * UC, at: centre },
        { q: g.q2 * UC, at: [(g.sep / 2) * CM, 0, 0] },
        { q: g.q3 * UC, at: [px * CM, py * CM, 0] },
      ];
      const charges = all.filter((c) => c.q !== 0);
      // Quadrature near a point charge just off the surface is slow to converge (a limit of the check, not of the
      // model): settings with a charge within 1 cm of the sphere are left out.
      const gap = Math.min(...charges.map((c) => Math.abs(Math.hypot(c.at[0] - centre[0], c.at[1], c.at[2]) - g.gaussR * CM)));
      if (gap < 0.99 * CM) continue;
      const flux = charges.length ? gaussFlux((p) => fieldOfCharges(charges, p, { constant: 'eps0' }), 'sphere', { radius: g.gaussR * CM, centre, panels: 32 }) : 0;
      const scale = charges.reduce((s, c) => s + Math.abs(c.q), 0) / fact('eps0').value;
      const label = JSON.stringify(g);
      expectClose(`${label} gaussFlux`, r.gaussFlux, flux, 1e-4, scale);
      expectClose(`${label} qEnclosed`, r.qEnclosed * UC, flux * fact('eps0').value, 1e-4, scale * fact('eps0').value);
      checked++;
    }
    expect(checked).toBeGreaterThan(100);
  }, 30_000);

  it('the line, sheet and shell fields: em-sim sums over point elements', () => {
    for (const g of grid({ source: ['line', 'sheet', 'shell'] as EfieldSource[], amount: [0.5, 3, 10], dist: [0.5, 4, 9, 10, 11, 25, 40] })) {
      if (g.source === 'shell' && g.dist === EF_SHELL_RADIUS) continue;
      const r = derive({ amount: g.amount, dist: g.dist }, { ...P0, source: g.source });
      const label = JSON.stringify(g);
      if (g.source === 'line') expectClose(`${label} appField`, r.appField, fieldOfLine({ lambda: g.amount * UC, d: g.dist * CM, constant: 'eps0' })[0], 1e-6);
      if (g.source === 'sheet') expectClose(`${label} appField`, r.appField, fieldOfSheet({ sigma: g.amount * UC, x: g.dist * CM, constant: 'eps0' })[0], 1e-6);
      if (g.source === 'shell') {
        const R = EF_SHELL_RADIUS * CM;
        const scale = (fact('k').value * g.amount * UC) / (R * R);
        expectClose(`${label} appField`, r.appField, fieldOfShell({ Q: g.amount * UC, R, r: g.dist * CM, constant: 'k' })[0], 1e-6, scale);
        expect(r.insideShell, label).toBe(g.dist < EF_SHELL_RADIUS ? 1 : 0);
      }
    }
  });

  it('a charge fired between the plates: the shift and exit angle from RK4, when it leaves without hitting a plate', () => {
    let checked = 0;
    for (const g of grid({ particle: ['electron', 'proton'] as EfieldParticle[], fieldE: [100, 1000, 20000], speed: [100, 3000, 30000] })) {
      const r = derive({ fieldE: g.fieldE, speed: g.speed }, { ...P0, particle: g.particle });
      if (r.hitsPlate) continue;
      const q = (g.particle === 'electron' ? -1 : 1) * fact('e').value;
      const m = fact(g.particle === 'electron' ? 'me' : 'mp').value;
      const v = g.speed * 1000;
      // The field points down the page (top plate +); the charge enters along +x.
      const trace = traceCharge({ q, m, v0: [v, 0, 0], B: [0, 0, 0], E: [0, -g.fieldE, 0], t: (EF_PLATE_LENGTH * CM) / v, steps: 50 });
      const end = trace.r.at(-1)!;
      const vEnd = trace.v.at(-1)!;
      const label = JSON.stringify(g);
      expectClose(`${label} along`, end[0], EF_PLATE_LENGTH * CM, 1e-12);
      expect(Math.abs(end[1]), label).toBeLessThan((EF_PLATE_GAP / 2) * CM);
      expectClose(`${label} exitDeflection`, r.exitDeflection, Math.abs(end[1]) / MM, 1e-9);
      expectClose(`${label} exitAngle`, r.exitAngle, Math.atan(Math.abs(vEnd[1]) / vEnd[0]) / DEG, 1e-9);
      checked++;
    }
    expect(checked).toBeGreaterThan(5);
  });
});

describe('capacitor model against em-sim', () => {
  const P0: CapacitorParams = capacitorModel.defaultParams;
  const base = capacitorModel.initialize(P0);
  const derive = (over: Partial<CapacitorState>, params: CapacitorParams = P0) => capacitorModel.derive({ ...base, ...over }, params);

  it('point charges: the potential and field at P, the work from A to P, q₀V and the pair’s energy', () => {
    let checked = 0;
    for (const g of grid({ arrangement: ['one', 'two'] as const, q1: [-10, -3, 0, 4], q2: [-6, 0, 10], separation: [2, 6, 12], at: [[5, 0], [0, 0], [-3, 0], [-1, 0.3], [15, -10], [-8, 6]] as const })) {
      const [px, py] = g.at;
      const r = derive({ q1: g.q1, q2: g.q2, separation: g.separation, px, py }, { ...P0, arrangement: g.arrangement });
      if (r.tooClose) continue;
      const charges: PointCharge[] = (
        g.arrangement === 'one'
          ? [{ q: g.q1 * NC, at: [0, 0, 0] as Vec3 }]
          : [
              { q: g.q1 * NC, at: [(-g.separation / 2) * CM, 0, 0] as Vec3 },
              { q: g.q2 * NC, at: [(g.separation / 2) * CM, 0, 0] as Vec3 },
            ]
      ).filter((c) => c.q !== 0);
      const P: Vec3 = [px * CM, py * CM, 0];
      const A: Vec3 = [CAP_POINT_A[0] * CM, CAP_POINT_A[1] * CM, 0];
      const V = charges.length ? potentialOfCharges(charges, P, { constant: 'k' }) : 0;
      const VA = charges.length ? potentialOfCharges(charges, A, { constant: 'k' }) : 0;
      const E = charges.length ? fieldOfCharges(charges, P, { constant: 'k' }) : ([0, 0, 0] as Vec3);
      const vScale = charges.reduce((s, c) => s + Math.abs(potentialOfCharges([c], P)), 0);
      const eScale = charges.reduce((s, c) => s + Math.hypot(...fieldOfCharges([c], P)), 0);
      const label = JSON.stringify(g);
      expectClose(`${label} potential`, r.potential, V, 1e-9, vScale);
      expectClose(`${label} potentialA`, r.potentialA, VA, 1e-9, vScale + Math.abs(VA));
      expectClose(`${label} fieldX`, r.fieldX * 1000, E[0], 1e-9, eScale);
      expectClose(`${label} fieldY`, r.fieldY * 1000, E[1], 1e-9, eScale);
      // q₀ = 1 nC carried from A to P by an outside agent: q₀(V_P − V_A), in µJ; and q₀V_P.
      expectClose(`${label} work`, r.work, (NC * (V - VA)) / 1e-6, 1e-9, (NC * (vScale + Math.abs(VA))) / 1e-6);
      expectClose(`${label} testEnergy`, r.testEnergy, (NC * V) / 1e-6, 1e-9, (NC * vScale) / 1e-6);
      if (g.arrangement === 'two' && charges.length === 2) {
        // The pair's energy: the work to bring q₂ in from far away against q₁'s field, q₂V₁ at q₂.
        const U = charges[1]!.q * potentialOfCharges([charges[0]!], charges[1]!.at, { constant: 'k' });
        expectClose(`${label} pairEnergy`, r.pairEnergy, U / 1e-6, 1e-9);
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('the parallel plates: C, C in air, Q, V, the field between the plates and the energy, battery on or off', () => {
    for (const g of grid({ area: [20, 100, 400], gap: [0.5, 2, 10], k: [1, 2.5, 10], voltage: [1, 100, 500], battery: [1, 0], charge: [0.3, 5, 40] })) {
      if (g.battery === 1 && g.charge !== 0.3) continue;
      const r = derive({ area: g.area, gap: g.gap, k: g.k, voltage: g.voltage, battery: g.battery, charge: g.charge });
      const A = g.area * CM * CM;
      const d = g.gap * MM;
      const plates = parallelPlate({ A, d, K: g.k });
      const held = g.battery === 1 ? undefined : g.charge * NC;
      const net = capacitorNetwork({
        nodes: ['+', '-'],
        capacitors: [{ a: '+', b: '-', C: plates.C }],
        sources: held === undefined ? [{ a: '+', b: '-', V: g.voltage }] : [],
        charges: held === undefined ? {} : { '+': held, '-': -held },
      });
      const Q = net.charges[0]!;
      const label = JSON.stringify(g);
      expectClose(`${label} capacitance`, r.capacitance, plates.C / 1e-12, 1e-9);
      expectClose(`${label} airCapacitance`, r.airCapacitance, parallelPlate({ A, d }).C / 1e-12, 1e-9);
      expectClose(`${label} plateCharge`, r.plateCharge, Q / NC, 1e-9);
      expectClose(`${label} plateVoltage`, r.plateVoltage, net.voltages[0]!, 1e-9);
      expectClose(`${label} plateField`, r.plateField * 1000, plates.fieldGap(Q), 1e-9);
      expectClose(`${label} plateEnergy`, r.plateEnergy, net.energy / 1e-6, 1e-9);
    }
  });

  it('series, parallel and mixed networks: C_eq, the charge drawn, each charge and voltage, and the energy, by a nodal solve', () => {
    const CIRCUITS: Record<Exclude<CapNetwork, 'share'>, { nodes: string[]; caps: [string, string][] }> = {
      series: { nodes: ['+', 'x', 'y', '-'], caps: [['+', 'x'], ['x', 'y'], ['y', '-']] },
      parallel: { nodes: ['+', '-'], caps: [['+', '-'], ['+', '-'], ['+', '-']] },
      mixed: { nodes: ['+', 'x', '-'], caps: [['+', 'x'], ['x', '-'], ['x', '-']] },
    };
    for (const network of ['series', 'parallel', 'mixed'] as const) {
      for (const g of grid({ c1: [1, 3, 12], c2: [1, 4, 12], c3: [2, 6, 12], voltage: [1, 50, 500] })) {
        const r = derive({ c1: g.c1, c2: g.c2, c3: g.c3, voltage: g.voltage }, { ...P0, network });
        const { nodes, caps } = CIRCUITS[network];
        const Cs = [g.c1, g.c2, g.c3].map((c) => c * UF);
        const net = capacitorNetwork({ nodes, capacitors: caps.map(([a, b], i) => ({ a, b, C: Cs[i]! })), sources: [{ a: '+', b: '-', V: g.voltage }] });
        const drawn = net.sourceCharges[0]!;
        const label = `${network} ${JSON.stringify(g)}`;
        expect(r.network, label).toBe(CAP_NETWORK_ORDER.indexOf(network));
        expectClose(`${label} ceq`, r.ceq, drawn / g.voltage / UF, 1e-9);
        expectClose(`${label} netCharge`, r.netCharge, drawn / UC, 1e-9);
        [r.capQ1, r.capQ2, r.capQ3].forEach((q, i) => expectClose(`${label} capQ${i + 1}`, q, net.charges[i]! / UC, 1e-9));
        [r.capV1, r.capV2, r.capV3].forEach((v, i) => expectClose(`${label} capV${i + 1}`, v, net.voltages[i]!, 1e-9));
        expectClose(`${label} netEnergy`, r.netEnergy, net.energy / 1e-6, 1e-9);
      }
    }
  });

  it('sharing: C₁ charged to V₀ and joined to an empty C₂ — the common voltage, charges and energy before, after and lost', () => {
    for (const g of grid({ c1: [1, 3, 12], c2: [1, 4, 12], c3: [2, 12], voltage: [1, 50, 500] })) {
      const r = derive({ c1: g.c1, c2: g.c2, c3: g.c3, voltage: g.voltage }, { ...P0, network: 'share' });
      const s = chargeSharing({ C1: g.c1 * UF, V1: g.voltage, C2: g.c2 * UF, V2: 0 });
      const label = JSON.stringify(g);
      expectClose(`${label} ceq`, r.ceq, (s.Q1 + s.Q2) / s.V / UF, 1e-9);
      expectClose(`${label} netCharge`, r.netCharge, (s.Q1 + s.Q2) / UC, 1e-9);
      expectClose(`${label} capQ1`, r.capQ1, s.Q1 / UC, 1e-9);
      expectClose(`${label} capQ2`, r.capQ2, s.Q2 / UC, 1e-9);
      expectClose(`${label} capV1`, r.capV1, s.V, 1e-9);
      expectClose(`${label} capV2`, r.capV2, s.V, 1e-9);
      expectClose(`${label} netEnergy`, r.netEnergy, s.energyAfter / 1e-6, 1e-9);
      expectClose(`${label} energyBefore`, r.energyBefore, s.energyBefore / 1e-6, 1e-9);
      expectClose(`${label} energyLost`, r.energyLost, s.energyLost / 1e-6, 1e-9, s.energyBefore / 1e-6);
    }
  });
});
