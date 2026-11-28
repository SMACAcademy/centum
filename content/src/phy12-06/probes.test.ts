import type { LabSpec, LongQuestion, McqQuestion, NumericQuestion, Question } from '@centum/content-schema';
import { buildQuestion, type Template } from '@centum/generators';
import { evaluateCondition } from '@centum/lab';
import { levelTemplates, planSession } from '@centum/learning';
import { inductionModel, type InductionParams, type InductionState } from '@centum/physics-models';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { pack } from './index';
import { templates } from './templates';

/**
 * Examiner probes for XII-6 (rulings-2-phy12-06). Each probe reads the numbers a learner sees in the printed prompt with
 * its own patterns (not the kit's readNumbers) and recomputes the answer by hand-style arithmetic, with μ₀ = 4π × 10⁻⁷
 * as printed, on seeds after the report's 1–3. Every branch a generator can take must appear. Wrong options are
 * recomputed from their named mistakes. Direction answers are found by an independent route: the induced field from
 * Lenz's law and the grip rule with the stated viewer, and q v × B as a cross product for the rod. No seed may print a
 * worked example or exercise of the reprint. The lab is run on the induction model: Watch, Predict, Challenge and the
 * Explain cards must say only what the model shows, and no stand-in readout may appear as a measured 0.
 */

const CH = 'phy12-06';
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 4);
const MU0 = 4 * Math.PI * 1e-7;
const PREFIX: Record<string, number> = { V: 1, mV: 1e3, 'µV': 1e6, A: 1, mA: 1e3, H: 1, mH: 1e3, 'µH': 1e6, J: 1, mJ: 1e3, 'µJ': 1e6, N: 1, mN: 1e3, W: 1, mW: 1e3, Wb: 1, mWb: 1e3, mC: 1e3, s: 1, ms: 1e3 };

const byId = (name: string): Template => {
  const t = templates.find((x) => x.id === `${CH}.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question;
const conv = (q: Question) => q.conventions.join(' ');
const optionText = (q: Question, id: string) => (q as McqQuestion).options.find((o) => o.id === id)!.text;
const chosen = (q: Question) => optionText(q, (q as McqQuestion).answer);
const byMistake = (q: Question, mistake: string) => {
  const e = (q as McqQuestion).errors.find((x) => x.mistake === mistake);
  return e ? optionText(q, e.value) : undefined;
};

/** The first capture of `re` in the prompt, as a number; the probe fails if the prompt does not print it. */
function grab(text: string, re: RegExp, k = 1): number {
  const m = text.match(re);
  if (!m) throw new Error(`no ${re} in: ${text}`);
  return Number(m[k]);
}
/** A value printed with "mH" or "H", in henry. */
const henry = (text: string, re: RegExp) => {
  const m = text.match(re);
  if (!m) throw new Error(`no ${re} in: ${text}`);
  return Number(m[1]) * (m[2] === 'mH' ? 1e-3 : 1);
};

/** The value in SI is converted to the unit the question asks for, which must be stated with the precision. */
function inUnit(q: Question, si: number) {
  const nq = q as NumericQuestion;
  const f = PREFIX[nq.unit];
  expect(f, `${q.id}: unknown unit ${nq.unit}`).toBeDefined();
  expect(conv(q), q.id).toContain(`Give the answer in ${nq.unit}, to 3 significant figures.`);
  return si * f!;
}

/** A numeric question's exact value and shown answer agree with an independent value x, in a sensible prefix. */
function expectNumeric(q: Question, x: number) {
  const nq = q as NumericQuestion;
  expect(Math.abs(nq.exact! - x), `${q.id}: exact ${nq.exact} vs ${x} | ${q.prompt}`).toBeLessThanOrEqual(1e-7 * Math.max(1, Math.abs(x)));
  expect(isRoundingBoundary(Number(x.toPrecision(12)), 3), `${q.id}: answer on a rounding boundary`).toBe(false);
  expect(nq.answer, q.id).toBe(roundSig(x, 3));
  expect(Math.abs(x) >= 0.01 && Math.abs(x) < 10000, `${q.id}: ${x} ${nq.unit} is an awkward prefix`).toBe(true);
  for (const e of nq.errors) expect(Math.abs(e.value - x), `${q.id}: wrong option equals answer`).toBeGreaterThan(0.02 * Math.abs(x));
}

/** Every wrong option is the value its named mistake gives (mistake text → independently recomputed value). */
function expectMistakes(q: Question, named: Record<string, number>) {
  for (const e of (q as NumericQuestion).errors) {
    const want = named[e.mistake];
    expect(want, `${q.id}: unexpected mistake "${e.mistake}"`).toBeDefined();
    expect(Math.abs(e.value - want!), `${q.id}: "${e.mistake}" gives ${want}, option shows ${e.value}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want!)));
  }
}

const cos = (d: number) => (d % 180 === 90 ? 0 : Math.cos((d * Math.PI) / 180));
const sin = (d: number) => (d % 180 === 0 ? 0 : Math.sin((d * Math.PI) / 180));

type Probe = (q: Question, tag: (t: string) => void) => void;

const PROBES: Record<string, Probe> = {
  'flux-tilt': (q, tag) => {
    const p = q.prompt;
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const B = grab(p, /field of ([\d.]+) T/);
    const plane = p.match(/with its plane at (\d+)° to the field/);
    const normal = plane ? 90 - Number(plane[1]) : p.includes('normal to its plane along the field') ? 0 : grab(p, /normal to its plane at (\d+)° to the field/);
    tag(plane ? `plane-${plane[1]}` : `normal-${normal}`);
    const f = 1e3;
    expect((q as NumericQuestion).unit).toBe('mWb');
    expectNumeric(q, inUnit(q, B * A * cos(normal)));
    expectMistakes(q, {
      'Used the angle with the plane': plane ? B * A * cos(Number(plane[1])) * f : NaN,
      'Used sin θ': B * A * sin(normal) * f,
      'Left the area in cm²': B * A * 1e4 * cos(normal) * f,
    });
  },
  'flux-linkage': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /winds (\d+) turns/);
    const A = grab(p, /frame (\d+) cm by/) * grab(p, /by (\d+) cm/) * 1e-4;
    const B = grab(p, /field of ([\d.]+) T/);
    const th = p.includes('normal to the frame at 60° to the field') ? 60 : 0;
    if (th === 0) expect(p).toContain('perpendicular to the plane of the frame');
    tag(`theta-${th}`);
    const x = N * B * A * cos(th);
    expectNumeric(q, inUnit(q, x));
    expectMistakes(q, { 'Gave the flux through one turn': x / N, 'Left the area in cm²': x * 1e4, 'Used sin θ': N * B * A * sin(th) });
  },
  'emf-field-change': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const [B1, B2, dt] = [grab(p, /from ([\d.]+) T to/), grab(p, /to ([\d.]+) T in/), grab(p, /T in ([\d.]+) s/)];
    expect(p).toMatch(/plane perpendicular to a uniform magnetic field/);
    tag(B2 > B1 ? 'raised' : 'lowered');
    expect(p).toContain(B2 > B1 ? 'raised' : 'lowered');
    const emf = (N * A * Math.abs(B2 - B1)) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    tag((q as NumericQuestion).unit);
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Left out the number of turns': (emf / N) * f,
      'Multiplied by the time': N * A * Math.abs(B2 - B1) * dt * f,
      'Used the final field instead of the change': ((N * A * B2) / dt) * f,
      'Left the area in cm²': emf * 1e4 * f,
    });
  },
  'emf-current': (q) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const R = grab(p, /resistance of ([\d.]+) Ω/);
    const B = grab(p, /field of ([\d.]+) T/);
    const dt = grab(p, /to zero in ([\d.]+) s/);
    const emf = (N * B * A) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf / R));
    expectMistakes(q, { 'Gave the emf, not the current': emf * f, 'Multiplied by the resistance': emf * R * f, 'Left out the number of turns': (emf / R / N) * f });
  },
  'emf-rotate': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const B = grab(p, /field of ([\d.]+) T/);
    const turn = grab(p, /through (\d+)°/);
    const dt = grab(p, /\) in ([\d.]+) s\./);
    tag(String(turn));
    // Flux per turn from +BA (facing) to BA cos(turn).
    const change = B * A * (1 - cos(turn));
    const emf = (N * change) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Took the change of flux as BA': turn === 180 ? ((N * B * A) / dt) * f : NaN,
      'Left out the number of turns': (change / dt) * f,
      'Multiplied by the time': N * change * dt * f,
      'Left the area in cm²': emf * 1e4 * f,
    });
  },
  'emf-graph': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const a = grab(p, /between t = (\d+) s/);
    const b = grab(p, /and t = (\d+) s/);
    const fig = q.figure as { type: string; yLabel: string; series: { points: [number, number][] }[] };
    expect(fig.type).toBe('graph');
    expect(fig.yLabel).toMatch(/Φ/);
    const pts = fig.series[0]!.points;
    // The learner reads the graph at whole seconds and on 2 mWb grid lines.
    for (const [x, y] of pts) {
      expect(Number.isInteger(x)).toBe(true);
      expect(y % 2).toBe(0);
    }
    const phi = (t: number) => {
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1]!;
        const [x1, y1] = pts[k]!;
        if (t <= x1) return y0 + ((y1 - y0) * (t - x0)) / (x1 - x0);
      }
      return pts[pts.length - 1]![1];
    };
    // The interval is one straight piece of the graph: its middle lies on the chord.
    expect(phi((a + b) / 2)).toBeCloseTo((phi(a) + phi(b)) / 2, 12);
    const rising = a === 0;
    tag(rising ? 'rise' : 'fall');
    const dPhi = Math.abs(phi(b) - phi(a)) * 1e-3;
    const emf = (N * dPhi) / (b - a);
    const peak = Math.max(...pts.map((x) => x[1])) * 1e-3;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Used the flux linkage instead of its rate of change': N * peak * f,
      'Divided by the time read from the origin': ((N * dPhi) / b) * f,
      'Left out the number of turns': (dPhi / (b - a)) * f,
    });
  },
  'loop-in-solenoid': (q, tag) => {
    const p = q.prompt;
    const n = grab(p, /has (\d+) turns per cm/) * 100;
    const k = grab(p, /small coil of (\d+) turns?/);
    const A = grab(p, /area ([\d.]+) cm²/) * 1e-4;
    const [I1, I2, dt] = [grab(p, /from (\d+) A to/), grab(p, /to (\d+) A in/), grab(p, /A in ([\d.]+) s/)];
    expect(conv(q)).toContain('μ₀ = 4π × 10⁻⁷ T m A⁻¹');
    tag(k === 1 ? 'one-turn' : 'many-turns');
    expect(p).toContain(k === 1 ? '1 turn,' : `${k} turns,`);
    const emf = (k * A * MU0 * n * Math.abs(I2 - I1)) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Used the turns per cm as turns per metre': (emf / 100) * f,
      'Left out the turns of the small coil': (emf / k) * f,
      'Left the area in cm²': emf * 1e4 * f,
      'Used the final current instead of the change': ((k * A * MU0 * n * I2) / dt) * f,
    });
  },
  'induced-charge': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const R = grab(p, /resistance (\d+) Ω/);
    const B = grab(p, /field of ([\d.]+) T/);
    const dt = grab(p, /takes ([\d.]+) s/);
    const flip = p.includes('turned through 180°');
    tag(flip ? 'flip' : p.includes('pulled right out') ? 'pulled' : 'switched-off');
    const q0 = (N * (flip ? 2 : 1) * B * A) / R;
    expectNumeric(q, inUnit(q, q0));
    expectMistakes(q, { 'Divided by the time': (q0 / dt) * 1e3, 'Took the change of flux as BA': flip ? (q0 / 2) * 1e3 : NaN, 'Left out the number of turns': (q0 / N) * 1e3 });
  },
  'motional-emf': (q, tag) => {
    const p = q.prompt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    if (p.includes('wingspan')) {
      tag('aircraft');
      const l = grab(p, /wingspan (\d+) m/);
      const v = grab(p, /horizontally at (\d+) m\/s/);
      const B = grab(p, /field is (\d+) µT/) * 1e-6;
      expect(p).toContain('vertical component');
      expectNumeric(q, inUnit(q, B * l * v));
      expectMistakes(q, { 'Left the field in µT': B * 1e6 * l * v * f });
      return;
    }
    tag('rod');
    const l = grab(p, /rod (\d+) cm long/) / 100;
    const v = grab(p, /slides at (\d+) m\/s/);
    const B = grab(p, /field of ([\d.]+) T/);
    expect(p).toContain('at right angles to one another');
    expectNumeric(q, inUnit(q, B * l * v));
    expectMistakes(q, { 'Left the length in cm': B * l * 100 * v * f, 'Took the emf as zero because the field is steady': 0 });
  },
  'rod-force': (q, tag) => {
    const p = q.prompt;
    const l = grab(p, /rod ([\d.]+) m long/);
    const v = grab(p, /steady (\d+) m\/s/);
    const R = grab(p, /by a ([\d.]+) Ω resistor/);
    const B = grab(p, /field of ([\d.]+) T/);
    const I = (B * l * v) / R;
    const F = B * I * l;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    if (p.endsWith('Find the current in the circuit.')) {
      tag('current');
      expectNumeric(q, inUnit(q, I));
      expectMistakes(q, { 'Gave the emf as the current': B * l * v * f });
    } else if (p.endsWith('Find the magnetic force on the rod.')) {
      tag('force');
      expectNumeric(q, inUnit(q, F));
      expectMistakes(q, { 'Wrote the force as Blv/R': I * f, 'Used the emf in place of the current': B * (B * l * v) * f });
    } else {
      tag('power');
      expect(p).toMatch(/Find the power needed to keep the rod moving at that speed\.$/);
      expectNumeric(q, inUnit(q, F * v));
      expect(F * v).toBeCloseTo(I * I * R, 12);
      expectMistakes(q, { 'Wrote the power as B²l²v/R': F * f });
    }
  },
  'rotating-rod': (q, tag) => {
    const p = q.prompt;
    const L = grab(p, /rod (\d+) cm long/) / 100;
    const revs = p.match(/at (\d+) revolutions per second/);
    const w = revs ? 2 * Math.PI * Number(revs[1]) : grab(p, /angular speed of (\d+) rad\/s/);
    const B = grab(p, /field of ([\d.]+) T/);
    tag(revs ? 'rev/s' : 'rad/s');
    const emf = 0.5 * B * w * L * L;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Used the speed of the outer end for the whole rod': 2 * emf * f,
      'Used revolutions per second as ω': revs ? 0.5 * B * Number(revs[1]) * L * L * f : NaN,
      'Left the length in cm': emf * 1e4 * f,
    });
  },
  'loop-exit': (q, tag) => {
    const p = q.prompt;
    const a = grab(p, /loop (\d+) cm by/);
    const b = grab(p, /by (\d+) cm lies/);
    const B = grab(p, /field of ([\d.]+) T/);
    const v = grab(p, /steady (\d+) cm\/s/);
    expect(p).toContain(`parallel to the ${a} cm sides`);
    expect(p).toContain(`moving along its ${b} cm sides`);
    if ((q as NumericQuestion).unit === 's') {
      tag('time');
      expect(p).toContain('starts wholly inside the field');
      expectNumeric(q, inUnit(q, b / v));
      expectMistakes(q, { 'Used the side parallel to the edge': a / v });
      return;
    }
    tag('emf');
    const emf = B * (a / 100) * (v / 100);
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, { 'Used the side along the motion': B * (b / 100) * (v / 100) * f, 'Left the length and speed in cm': B * a * v * f });
  },
  'mutual-emf': (q, tag) => {
    const p = q.prompt;
    const M = henry(p, /mutual inductance of ([\d.]+) (mH|H)\./);
    const [I1, I2, dt] = [grab(p, /from (\d+) A to/), grab(p, /to (\d+) A in/), grab(p, /A in ([\d.]+) s/)];
    tag(p.includes(' mH.') ? 'mH' : 'H');
    const emf = (M * Math.abs(I2 - I1)) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, {
      'Gave M ΔI, the change of flux linkage': M * Math.abs(I2 - I1) * f,
      'Used the final current instead of its change': ((M * I2) / dt) * f,
      'Left M in mH': emf * 1e3 * f,
    });
  },
  'mutual-flux': (q, tag) => {
    const p = q.prompt;
    if ((q as NumericQuestion).unit === 'Wb') {
      tag('linkage');
      const M = grab(p, /inductance of ([\d.]+) H/);
      const I = grab(p, /from 0 to (\d+) A/);
      const dt = grab(p, /A in ([\d.]+) s/);
      expectNumeric(q, inUnit(q, M * I));
      expectMistakes(q, { 'Divided by the time': (M * I) / dt });
      return;
    }
    tag('M');
    const I = grab(p, /current of (\d+) A/);
    const phi = grab(p, /flux of ([\d.]+) mWb/) * 1e-3;
    const N = grab(p, /each of the (\d+) turns/);
    const M = (N * phi) / I;
    expectNumeric(q, inUnit(q, M));
    expectMistakes(q, { 'Used the flux through one turn': (phi / I) * PREFIX[(q as NumericQuestion).unit]! });
  },
  'mutual-solenoids': (q, tag) => {
    const p = q.prompt;
    const l = grab(p, /each (\d+) cm long/) / 100;
    const N1 = grab(p, /inner one has (\d+) turns/);
    const A1 = grab(p, /inner one has \d+ turns and a cross-section of (\d+) cm²/) * 1e-4;
    const N2 = grab(p, /outer one has (\d+) turns/);
    const A2 = grab(p, /outer one has \d+ turns and a cross-section of (\d+) cm²/) * 1e-4;
    expect(A2).toBeGreaterThan(A1);
    expect(conv(q)).toContain('μ₀ = 4π × 10⁻⁷ T m A⁻¹');
    const M = (MU0 * N1 * N2 * A1) / l;
    const rate = p.match(/changing at (\d+) A\/s/);
    tag(rate ? 'emf' : 'M');
    const x = rate ? M * Number(rate[1]) : M;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, x));
    expectMistakes(q, { 'Used the outer cross-section': ((x * A2) / A1) * f, 'Put total turns in place of turns per metre': x * l * l * f });
  },
  'coaxial-coils': (q) => {
    const p = q.prompt;
    const N1 = grab(p, /small flat coil of (\d+) turns/);
    const r1 = grab(p, /small flat coil of \d+ turns and radius ([\d.]+) cm/) / 100;
    const N2 = grab(p, /large flat coil of (\d+) turns/);
    const r2 = grab(p, /large flat coil of \d+ turns and radius (\d+) cm/) / 100;
    expect(r1 / r2).toBeLessThanOrEqual(0.2);
    const M = (MU0 * N1 * N2 * Math.PI * r1 * r1) / (2 * r2);
    // The printed π² = 9.87 gives the same three figures.
    expect(conv(q)).toContain('Take π² = 9.87.');
    const printed = ((4e-7 * 9.87 * N1 * N2 * r1 * r1) / (2 * r2)) * PREFIX[(q as NumericQuestion).unit]!;
    expect(roundSig(printed, 3), q.id).toBe((q as NumericQuestion).answer);
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, M));
    expectMistakes(q, { 'Used πr₁ for the area': (M / r1) * f, 'Used the small radius for the large coil’s field': ((M * r2) / r1) * f, 'Took the field at the centre as μ₀NI/r': 2 * M * f });
  },
  'self-emf': (q, tag) => {
    const p = q.prompt;
    const L = henry(p, /self-inductance ([\d.]+) (mH|H) is/);
    const [I1, I2, dt] = [grab(p, /from (\d+) A to/), grab(p, /to (\d+) A in/), grab(p, /A in ([\d.]+) s/)];
    tag(I2 > I1 ? 'rising' : 'falling');
    expect(q.explanation).toContain(I2 > I1 ? 'against the current' : 'along the current');
    const emf = (L * Math.abs(I2 - I1)) / dt;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, emf));
    expectMistakes(q, { 'Used L × I': L * Math.max(I1, I2) * f, 'Left L in mH': emf * 1e3 * f });
  },
  'self-find-l': (q, tag) => {
    const p = q.prompt;
    const [I1, I2, dt] = [grab(p, /from (\d+) A to/), grab(p, /to (\d+) A in/), grab(p, /A in ([\d.]+) s/)];
    const E = grab(p, /emf of ([\d.]+) V/);
    const L = (E * dt) / Math.abs(I2 - I1);
    const unit = (q as NumericQuestion).unit;
    tag(unit);
    const f = PREFIX[unit]!;
    expectNumeric(q, inUnit(q, L));
    expectMistakes(q, { 'Divided the emf by the current': (E / Math.max(I1, I2)) * f, 'Turned the ratio upside down': (Math.abs(I2 - I1) / (E * dt)) * f });
  },
  'solenoid-l': (q, tag) => {
    const p = q.prompt;
    const l = grab(p, /solenoid (\d+) cm long/) / 100;
    const N = grab(p, /has (\d+) turns/);
    const A = grab(p, /cross-sectional area of (\d+) cm²/) * 1e-4;
    const core = p.match(/relative permeability (\d+)/);
    const mu = core ? Number(core[1]) : 1;
    if (!core) expect(p).toContain('air inside');
    tag(core ? 'core' : 'air');
    const L = (mu * MU0 * N * N * A) / l;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, L));
    expectMistakes(q, { 'Used N instead of N²': (L / N) * f, 'Used n²Al with n as the total turns': L * l * l * f, 'Left the area in cm²': L * 1e4 * f, 'Left out the core': (L / mu) * f });
  },
  'l-scaling': (q, tag) => {
    const p = q.prompt;
    const L0 = grab(p, /self-inductance of (\d+) mH/);
    let L: number;
    let named: Record<string, number>;
    if (p.includes('number of turns is made')) {
      const k = grab(p, /made (\d+) times as large, wound/);
      tag('turns');
      L = L0 * k * k;
      named = { 'Took L proportional to N': L0 * k };
    } else if (p.includes('stretched')) {
      const k = grab(p, /stretched to (\d+) times/);
      tag('stretch');
      L = L0 / k;
      named = { 'Took L to grow with the length': L0 * k };
    } else if (p.includes('relative permeability')) {
      const mu = grab(p, /relative permeability (\d+)/);
      tag('core');
      L = L0 * mu;
      named = { 'Left out the core': L0 };
    } else {
      const k = grab(p, /current through it is made (\d+) times/);
      tag('current');
      L = L0;
      named = { 'Took L to grow with the current': L0 * k, 'Took L to grow with the square of the current': L0 * k * k };
    }
    expectNumeric(q, inUnit(q, L * 1e-3));
    expectMistakes(q, named);
  },
  'inductor-energy': (q, tag) => {
    const p = q.prompt;
    const L = henry(p, /self-inductance ([\d.]+) (mH|H) carries/);
    const I = grab(p, /current of (\d+) A/);
    const U = 0.5 * L * I * I;
    const unit = (q as NumericQuestion).unit;
    tag(unit);
    const f = PREFIX[unit]!;
    expectNumeric(q, inUnit(q, U));
    expectMistakes(q, { 'Left out the half': 2 * U * f, 'Used I instead of I²': 0.5 * L * I * f });
  },
  'energy-current': (q, tag) => {
    const p = q.prompt;
    if ((q as NumericQuestion).unit === 'A') {
      tag('I');
      const L = henry(p, /self-inductance ([\d.]+) (mH|H) stores/);
      const U = grab(p, /stores ([\d.]+) J/);
      expectNumeric(q, inUnit(q, Math.sqrt((2 * U) / L)));
      expectMistakes(q, { 'Forgot the square root': (2 * U) / L, 'Left out the half': Math.sqrt(U / L) });
      return;
    }
    tag('L');
    const I = grab(p, /current of (\d+) A/);
    const U = grab(p, /stores ([\d.]+) J/);
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, (2 * U) / (I * I)));
    expectMistakes(q, { 'Left out the half': (U / (I * I)) * f, 'Divided by I instead of I²': ((2 * U) / I) * f });
  },
  'solenoid-energy': (q) => {
    const p = q.prompt;
    const l = grab(p, /solenoid (\d+) cm long/) / 100;
    const N = grab(p, /has (\d+) turns/);
    const A = grab(p, /cross-sectional area of (\d+) cm²/) * 1e-4;
    const I = grab(p, /current of (\d+) A/);
    const L = (MU0 * N * N * A) / l;
    const U = 0.5 * L * I * I;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, U));
    expectMistakes(q, { 'Left out the half': 2 * U * f, 'Used μ₀NA/l for L': (U / N) * f, 'Used I instead of I²': 0.5 * L * I * f });
  },
  'lr-growth': (q, tag) => {
    const p = q.prompt;
    const L = grab(p, /inductance (\d+) mH/) * 1e-3;
    const R = grab(p, /resistance (\d+) Ω/);
    // Both forms state an ideal battery, so the steady current is E/R.
    expect(p).toContain('negligible internal resistance');
    const grow = p.includes('after the switch is closed');
    tag(grow ? 'grow' : 'decay');
    const E = grow ? grab(p, /battery of emf (\d+) V/) : grab(p, /of a (\d+) V battery/);
    const t = (grow ? grab(p, /current (\d+) ms after/) : grab(p, /current (\d+) ms later/)) * 1e-3;
    const tau = L / R;
    const growth = (E / R) * (1 - Math.exp(-t / tau));
    const decay = (E / R) * Math.exp(-t / tau);
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, grow ? growth : decay));
    const rl = Math.exp(-t / (R / L));
    expectMistakes(q, {
      'Used the decay formula': decay * f,
      'Used the growth formula': growth * f,
      'Took the final current at once': (E / R) * f,
      'Took the time constant as R/L': (grow ? (E / R) * (1 - rl) : (E / R) * rl) * f,
    });
  },
  'lr-time-constant': (q, tag) => {
    const p = q.prompt;
    const L = grab(p, /inductance (\d+) mH/) * 1e-3;
    const R = grab(p, /resistance (\d+) Ω/);
    const half = p.includes('half its final value');
    tag(half ? 'half' : 'tau');
    const tau = L / R;
    expectNumeric(q, inUnit(q, half ? tau * Math.LN2 : tau));
    // The R/L slip read as a number of milliseconds, as the option shows it.
    expectMistakes(q, half ? { 'Took half the final value at one time constant': tau * 1e3, 'Took the time constant as R/L': (R / L) * Math.LN2 } : { 'Took the time constant as R/L': R / L });
  },
  'generator-peak': (q) => {
    const p = q.prompt;
    const N = grab(p, /has (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const nu = grab(p, /spins at (\d+) revolutions per second/);
    const B = grab(p, /field of ([\d.]+) T/);
    const peak = N * B * A * 2 * Math.PI * nu;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, peak));
    expectMistakes(q, { 'Used ν in place of ω': N * B * A * nu * f, 'Left out the number of turns': (peak / N) * f });
  },
  'generator-instant': (q, tag) => {
    const p = q.prompt;
    const N = grab(p, /coil of (\d+) turns/);
    const A = grab(p, /area (\d+) cm²/) * 1e-4;
    const w = grab(p, /turns at (\d+) rad\/s/);
    const B = grab(p, /field of ([\d.]+) T/);
    const th = grab(p, /makes (\d+)° with the field/);
    tag(String(th));
    const peak = N * B * A * w;
    const f = PREFIX[(q as NumericQuestion).unit]!;
    expectNumeric(q, inUnit(q, peak * sin(th)));
    expectMistakes(q, { 'Used cos θ': peak * cos(th) * f, 'Gave the peak emf': peak * f });
  },
};

const EXPECTED_TAGS: Record<string, string[]> = {
  'flux-tilt': ['normal-0', 'normal-60', 'plane-30', 'plane-90'],
  'flux-linkage': ['theta-0', 'theta-60'],
  'emf-field-change': ['raised', 'lowered', 'V', 'mV'],
  'emf-rotate': ['90', '180'],
  'emf-graph': ['rise', 'fall'],
  'loop-in-solenoid': ['one-turn', 'many-turns'],
  'induced-charge': ['flip', 'pulled', 'switched-off'],
  'motional-emf': ['aircraft', 'rod'],
  'rod-force': ['current', 'force', 'power'],
  'rotating-rod': ['rev/s', 'rad/s'],
  'loop-exit': ['time', 'emf'],
  'mutual-emf': ['mH', 'H'],
  'mutual-flux': ['linkage', 'M'],
  'mutual-solenoids': ['emf', 'M'],
  'self-emf': ['rising', 'falling'],
  'self-find-l': ['mH', 'H'],
  'solenoid-l': ['core', 'air'],
  'l-scaling': ['turns', 'stretch', 'core', 'current'],
  'inductor-energy': ['mJ', 'J'],
  'energy-current': ['I', 'L'],
  'lr-growth': ['grow', 'decay'],
  'lr-time-constant': ['half', 'tau'],
  'generator-instant': ['30', '60', '90'],
};

describe('phy12-06 probes: answers recomputed from the printed prompt', () => {
  it('has a probe for every numeric template', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) expect(PROBES[t.id.replace(`${CH}.`, '')], t.id).toBeDefined();
  });

  it.each(Object.keys(PROBES))('%s', (name) => {
    const seen = new Set<string>();
    for (const seed of SEEDS) PROBES[name]!(build(name, seed), (t) => seen.add(t));
    for (const t of EXPECTED_TAGS[name] ?? []) expect([...seen], `${name} never takes branch ${t}`).toContain(t);
  });

  it('no working line repeats the SI value as the answer in the same unit', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 60)) {
        for (const w of buildQuestion(t, seed).question.working) {
          const m = w.text.match(/= ([\d.]+)\\,\\text\{(\w+)\} = ([\d.]+)\\,\\text\{(\w+)\}\$$/);
          if (m) expect(m[1] === m[3] && m[2] === m[4], `${t.id}: ${w.text}`).toBe(false);
        }
      }
    }
  });

  it('only entrance items say a calculator may be used', () => {
    for (const t of templates) {
      for (const seed of [4, 9, 17]) {
        const q = buildQuestion(t, seed).question;
        if (/calculator/.test(conv(q))) expect(t.learningStage, t.id).toBe('entrance');
      }
    }
  });
});

describe('phy12-06 probes: directions by an independent route', () => {
  it('lenz-magnet: the induced field opposes the change, seen from the magnet', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('lenz-magnet', seed);
      const p = q.prompt;
      expect(p).toContain('Seen from the side of the magnet');
      const north = p.includes('north pole facing the coil');
      const closer = /pushed towards the coil|moved towards it/.test(p);
      seen.add(`${north ? 'N' : 'S'}-${closer ? 'closer' : 'further'}`);
      // Axis pointing from the magnet through the coil (away from the viewer): +1. A north pole's field at the coil
      // points away from it (+1); a south pole's towards it (−1). The flux grows while the magnet and coil close up.
      const applied = north ? 1 : -1;
      const induced = closer ? -applied : applied;
      // A coil field pointing back at the viewer (−1) leaves the near face: a north face, and by the grip rule an
      // anticlockwise current as the viewer sees it.
      const sense = induced === -1 ? 'Anticlockwise' : 'Clockwise';
      const face = induced === -1 ? 'north' : 'south';
      expect(chosen(q), p).toBe(`${sense}; the near face of the coil becomes a ${face} pole`);
      // Like poles repel: approaching, the near face matches the facing pole; receding, it is the opposite one.
      expect(face === (north ? 'north' : 'south'), p).toBe(closer);
      const flipped = `${sense === 'Clockwise' ? 'Anticlockwise' : 'Clockwise'}; the near face of the coil becomes a ${face === 'north' ? 'south' : 'north'} pole`;
      expect(byMistake(q, closer ? 'Made the current help the change' : 'Made the coil’s field oppose the magnet’s field')).toBe(flipped);
      expect(byMistake(q, 'Read the face’s pole with the rule reversed')).toBe(`${sense}; the near face of the coil becomes a ${face === 'north' ? 'south' : 'north'} pole`);
      expect(byMistake(q, 'Expected a current only with the magnet inside the coil')).toMatch(/^No current flows/);
    }
    expect(seen.size).toBe(4);
  });

  it('lenz-loop: the induced field opposes the change, seen on the page', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('lenz-loop', seed);
      const p = q.prompt;
      expect(p).toContain('As seen on the page');
      const out = p.includes('directed out of the page (⊙)');
      if (!out) expect(p).toContain('directed into the page (⊗)');
      const rising = /increasing|pushed further into/.test(p);
      seen.add(`${out ? 'out' : 'in'}-${rising ? 'rise' : 'fall'}`);
      const applied = out ? 1 : -1; // +1 out of the page, towards the viewer
      const induced = rising ? -applied : applied;
      // Grip rule: a field out of the page inside the loop needs an anticlockwise current as the viewer sees it.
      const sense = induced === 1 ? 'Anticlockwise' : 'Clockwise';
      expect(chosen(q), p).toBe(`${sense}; its own field inside the loop points ${induced === 1 ? 'out of' : 'into'} the page`);
    }
    expect(seen.size).toBe(4);
  });

  it('rod-polarity: q v × B as a cross product, x right, y up, z out of the page', () => {
    const cross = (a: number[], b: number[]) => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('rod-polarity', seed);
      const p = q.prompt;
      const v = [p.includes('moved to the right') ? 1 : -1, 0, 0];
      const B = [0, 0, p.includes('points out of the page (⊙)') ? 1 : -1];
      seen.add(`${v[0]}-${B[2]}`);
      const Fy = cross(v, B)[1]!;
      // Positive charge is pushed to the top if Fy > 0: that end is positive, and in the rod (the source) the current
      // flows towards it.
      const want = Fy > 0 ? 'The top end; the current flows up the rod' : 'The bottom end; the current flows down the rod';
      expect(chosen(q), p).toBe(want);
      expect(byMistake(q, 'Treated the rod like a resistor')).toBe(Fy > 0 ? 'The top end; the current flows down the rod' : 'The bottom end; the current flows up the rod');
      expect(byMistake(q, 'Reversed the force on the charges')).toBe(Fy > 0 ? 'The bottom end; the current flows down the rod' : 'The top end; the current flows up the rod');
    }
    expect(seen.size).toBe(4);
  });

  it('back-emf-sense: against a rising current, along a falling one', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('back-emf-sense', seed);
      const rising = /growing|increased/.test(q.prompt);
      seen.add(String(rising));
      expect(chosen(q), q.prompt).toBe(rising ? 'Against the current' : 'Along the current');
    }
    expect(seen.size).toBe(2);
  });
});

describe('phy12-06 probes: originality', () => {
  // The reprint's worked examples and exercises (numbers only, checked privately): no seed may print one.
  it('no seed prints a worked example or exercise of the reprint', () => {
    for (const seed of Array.from({ length: 400 }, (_, i) => i + 1)) {
      const p = (name: string) => build(name, seed).prompt;
      expect(p('loop-in-solenoid'), 'reprint ex 6-3').not.toMatch(/15 turns per cm[\s\S]*2 cm²/);
      expect(p('loop-exit'), 'reprint ex 6-4').not.toMatch(/loop 8 cm by 2 cm|loop 2 cm by 8 cm/);
      expect(p('rotating-rod'), 'reprint ex 6-5').not.toMatch(/100 cm long[\s\S]*400 rad\/s/);
      expect(p('self-find-l'), 'reprint ex 6-7').not.toMatch(/from 5 A to 0 A in 0\.1 s, an emf of 200 V/);
      expect(p('mutual-flux'), 'reprint ex 6-8').not.toMatch(/1\.5 H[\s\S]*0 to 20 A/);
      expect(p('emf-rotate'), 'reprint worked ex 6-3').not.toMatch(/coil of 500 turns[\s\S]*in 0\.25 s/);
      expect(p('emf-current'), 'reprint worked ex 6-2').not.toMatch(/0\.5 Ω[\s\S]*0\.70 s|0\.1 T[\s\S]*0\.7 s/);
      expect(p('generator-peak'), 'reprint worked ex 6-10').not.toMatch(/100 turns, each of area 1000 cm²/);
    }
  });
});

describe('phy12-06 probes: hand-written items', () => {
  const hw = (k: number) => pack.handwritten.find((q) => q.id === `hw:${CH}:${String(k).padStart(2, '0')}`)!;

  it('hw:28 options are the results of their named mistakes', () => {
    const q = hw(28);
    const v = (m: string) => Number(byMistake(q, m)!.replace(' V', ''));
    expect(Number(chosen(q).replace(' V', ''))).toBeCloseTo((0.5 - 0.1) / 0.2, 12);
    expect(v('Used the final flux linkage')).toBeCloseTo(0.1 / 0.2, 12);
    expect(v('Multiplied by the time')).toBeCloseTo(0.4 * 0.2, 12);
    expect(v('Used the starting flux linkage')).toBeCloseTo(0.5 / 0.2, 12);
  });

  it('hw:19 works out to the M its model answer gives', () => {
    expect((MU0 * 300 * 150 * 6e-4) / 0.3).toBeCloseTo(1.131e-4, 7);
    expect((hw(19) as LongQuestion).model.at(-1)!.text).toContain('1.13 × 10⁻⁴ H');
  });

  it('hw:12 options are the results of their named mistakes (0.5 H, 2 A steady)', () => {
    const q = hw(12);
    expect(chosen(q)).toBe('zero');
    expect(byMistake(q, 'Used L × I')).toBe('1 V, against the current');
    expect(byMistake(q, 'Used LI², twice the stored energy')).toBe('2 V, against the current');
  });

  it('long answers add up to the marks their prompts state', () => {
    for (const q of pack.handwritten) {
      if (q.kind !== 'long') continue;
      const stated = q.prompt.match(/\((\d+) marks\)$/);
      expect(stated, q.id).not.toBeNull();
      expect(q.marks, q.id).toBe(Number(stated![1]));
    }
  });

  it('the motional-emf board answer (hw:29) is a CBSE board item in board form', () => {
    const q = hw(29);
    expect(q.exams).toContain('cbse12');
    expect(q.marks).toBe(3);
    expect(pack.ladder.find((l) => l.kind === 'board')!.source.handwrittenIds).toContain(q.id);
  });
});

describe('phy12-06 probes: scope', () => {
  const NOT_CBSE = ['eddy-currents', 'lr-circuits', 'ac-generator'];
  const entranceOnly = (q: { exams: string[]; conceptId: string; learningStage: string }) => !q.exams.includes('cbse12') || NOT_CBSE.includes(q.conceptId) || q.learningStage === 'entrance';

  it('no CBSE level and not the checkpoint ever draws an entrance concept or item', () => {
    for (const level of pack.ladder.filter((l) => l.kind !== 'entrance' && l.count > 0)) {
      for (const id of level.source.handwrittenIds ?? []) expect(entranceOnly(pack.handwritten.find((q) => q.id === id)!), `${level.id} → ${id}`).toBe(false);
      // A level with enough hand-written questions never falls back to templates (planSession).
      if ((level.source.handwrittenIds ?? []).length < level.count) for (const t of levelTemplates(level, templates)) expect(entranceOnly(t), `${level.id} → ${t.id}`).toBe(false);
      for (let attempt = 1; attempt <= 30; attempt++) {
        for (const q of planSession(pack, templates, level, 'probe', attempt).questions) expect(entranceOnly(q), `${level.id} → ${q.id}`).toBe(false);
      }
    }
  });

  it('easy and medium CBSE items are not tagged JEE Advanced; complex CBSE items are (the XII-3 convention)', () => {
    for (const t of templates.filter((x) => x.exams.includes('cbse12'))) {
      if (t.difficulty === 'complex') expect(t.exams, t.id).toEqual(['cbse12', 'jee-main', 'jee-adv', 'neet']);
      else expect(t.exams, t.id).toEqual(['cbse12', 'jee-main', 'neet']);
    }
  });

  it('motional emf is CBSE and practised in CBSE levels; inductor energy is CBSE with its derivation', () => {
    const concept = (id: string) => pack.concepts.find((c) => c.id === id)!;
    expect(concept('motional-emf').exams).toContain('cbse12');
    expect(concept('inductor-energy').exams).toContain('cbse12');
    expect(concept('inductor-energy').depth).toBe('derivation-required');
    const cbseLevels = pack.ladder.filter((l) => l.kind !== 'entrance').flatMap((l) => levelTemplates(l, templates).map((t) => t.id));
    for (const name of ['motional-emf', 'rod-force', 'rod-polarity', 'rotating-rod', 'loop-exit', 'inductor-energy', 'energy-current', 'solenoid-energy']) expect(cbseLevels, name).toContain(`${CH}.${name}`);
  });
});

// ── The lab, run on the induction model ────────────────────────────────────────────────────────────────────────
const lab = pack.labs[0] as LabSpec;
const BASE: InductionParams = { ...inductionModel.defaultParams, ...(lab.simulation.params as Partial<InductionParams>) };
const binding = new Map(lab.variables.map((v) => [v.id, v.binding]));
const resultOf = new Map(lab.quantities.map((x) => [x.id, x.result]));
type Snap = { state: InductionState; params: InductionParams; r: Record<string, number> };

/** The model's results after applying `set` (by variable id, as the lab does) on top of `from`. */
function at(set: Record<string, unknown>, from?: Snap): Snap {
  let state = from?.state ?? inductionModel.initialize(BASE);
  const params = { ...(from?.params ?? BASE) } as Record<string, unknown>;
  for (const [id, value] of Object.entries(set)) {
    const b = binding.get(id);
    expect(b, `no lab variable ${id}`).toBeDefined();
    if (b!.kind === 'param') params[b!.key] = value;
  }
  for (const [id, value] of Object.entries(set)) {
    const b = binding.get(id)!;
    if (b.kind === 'state') state = inductionModel.setVariable(state, b.key, value as number, params as InductionParams);
  }
  return { state, params: params as InductionParams, r: inductionModel.derive(state, params as InductionParams) as unknown as Record<string, number> };
}

describe('phy12-06 probes: the lab', () => {
  it('every Watch step says what the model shows', () => {
    let s: Snap | undefined;
    const steps = lab.watch.map((w) => (s = at(w.set as Record<string, unknown>, s)).r);
    expect(steps[0]!.fluxPerTurnMilli).toBeCloseTo(5, 9);
    expect(steps[1]!.fluxPerTurnMilli).toBeCloseTo(2.5, 9);
    expect(at({ tilt: 90 }).r.fluxPerTurn).toBe(0);
    // Magnet pushed in: flux rising, an emf.
    expect(steps[2]!.moving).toBe(1);
    expect(steps[2]!.magnetEmfMilli).toBeGreaterThan(0);
    // Anticlockwise seen from the magnet, a north face, repelling.
    expect(steps[3]!.circulation).toBe(1);
    expect(steps[3]!.facePole).toBe(1);
    expect(steps[3]!.push).toBe(1);
    // Pulled out: reversed, a south face attracting.
    expect(steps[4]!.circulation).toBe(-1);
    expect(steps[4]!.facePole).toBe(-1);
    expect(steps[4]!.push).toBe(-1);
    // Twice as fast at the same place: twice the emf of step 4 (0.5 m/s, 6 cm, pushed in).
    expect(steps[5]!.magnetEmfSize! / steps[3]!.magnetEmfSize!).toBeCloseTo(2, 9);
    // L ≈ 10 mH, back emf ≈ 20 mV against the rise.
    expect(steps[6]!.inductanceMilli).toBeCloseTo(10.05, 2);
    expect(steps[6]!.changing).toBe(1);
    expect(steps[6]!.backEmf! * 1000).toBeCloseTo(-20.1, 1);
    // M ≈ 1.0 mH over the solenoid's 20 cm², about 2 mV.
    expect(steps[7]!.linkedArea).toBe(20);
    expect(steps[7]!.mutualMilli).toBeCloseTo(1.005, 3);
    expect(steps[7]!.secondaryEmfMilli).toBeCloseTo(2.01, 2);
  });

  it('every Predict explanation gives the numbers the model shows', () => {
    const run = (id: string) => {
      const p = lab.activities.predict.find((x) => x.id === id)!;
      const given = at(p.given as Record<string, unknown>);
      return [at({ [p.variable]: p.from }, given).r[p.quantity]!, at({ [p.variable]: p.to }, given).r[p.quantity]!] as [number, number];
    };
    const [e1, e2] = run('faster-magnet');
    expect(e2 / e1).toBeCloseTo(4, 9);
    const [f1, f2] = run('tilt-coil');
    expect(f1 * 1e3).toBeCloseTo(5, 9);
    expect(f2 * 1e3).toBeCloseTo(2.5, 9);
    const [l1, l2] = run('more-turns');
    expect(l1 * 1e3).toBeCloseTo(2.51, 2);
    expect(l2 * 1e3).toBeCloseTo(10.05, 2);
  });

  it('the experiment shows the emf in proportion to the speed', () => {
    const emf = (v: number) => at({ pole: 'north', motion: 'in', distance: 3, magnetSpeed: v }).r.magnetEmfMilli!;
    for (const v of [0.4, 0.6, 0.8]) expect(emf(v) / emf(0.2)).toBeCloseTo(v / 0.2, 9);
  });

  it('every Observe and Challenge goal can be reached, and each success line is what the model shows', () => {
    const ok = (cond: Parameters<typeof evaluateCondition>[0], r: Record<string, number>) => evaluateCondition(cond, { results: r });
    const obs = (id: string) => lab.activities.observe.find((o) => o.id === id)!.condition;
    expect(ok(obs('edge-on'), at({ tilt: 90 }).r)).toBe(true);
    expect(ok(obs('repel'), at({ pole: 'south', motion: 'in', distance: 6 }).r)).toBe(true);
    expect(ok(obs('attract'), at({ pole: 'north', motion: 'out', distance: 6 }).r)).toBe(true);
    expect(ok(obs('big-emf'), at({ magnetSpeed: 1, distance: 3 }).r)).toBe(true);
    const ch = (id: string) => lab.activities.challenges.find((c) => c.id === id)!;
    const quarter = ch('quarter-flux');
    for (const tilt of [75, 76]) expect(ok(quarter.goal, at({ ...(quarter.given as Record<string, unknown>), tilt }).r), `tilt ${tilt}`).toBe(true);
    const tenth = ch('tenth-joule');
    const r1 = at({ ...(tenth.given as Record<string, unknown>), current: 4.5 }).r;
    expect(ok(tenth.goal, r1)).toBe(true);
    expect(r1.energy).toBeCloseTo(0.1018, 4);
    const five = ch('five-millivolts');
    const r2 = at({ ...(five.given as Record<string, unknown>), rampRate: 5 }).r;
    expect(ok(five.goal, r2)).toBe(true);
    expect(r2.mutualMilli).toBeCloseTo(1.005, 3);
  });

  it('no Explain card shows a stand-in readout outside the condition that makes it real', () => {
    const standIns: Record<string, string> = {};
    for (const x of lab.quantities) for (const u of x.unavailable ?? []) if (u.when.type === 'compare') standIns[x.id] = u.when.quantity;
    // Every stand-in the model has carries a rule.
    for (const [flag, ids] of [['moving', ['dPhiDt', 'emf', 'emfSize', 'emfMilli', 'coilI']], ['rodSense', ['motional', 'iRod', 'fRod', 'pPush', 'pHeat']], ['changing', ['dIdt', 'backEmfQ', 'emf2', 'emf2Milli']]] as const) {
      for (const id of ids) expect(standIns[id], id).toBe(flag);
    }
    for (const card of lab.activities.explain) {
      const used = [...card.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!);
      for (const id of used) expect(resultOf.has(id), `${card.id}: {{${id}}}`).toBe(true);
      const flags = new Set(used.filter((id) => standIns[id]).map((id) => standIns[id]!));
      for (const flag of flags) {
        const w = card.when;
        expect(w && w.type === 'compare' && w.quantity === flag && ((w.op === 'eq' && w.value !== 0) || (w.op === 'neq' && w.value === 0)), `${card.id} shows a ${flag} stand-in`).toBe(true);
      }
    }
    // The still magnet, resting rod and steady current really do show their twins.
    const shown = (r: Record<string, number>) => lab.activities.explain.filter((e) => !e.when || evaluateCondition(e.when, { results: r })).map((e) => e.id);
    const still = at({ motion: 'in', distance: 0, rodVelocity: 0, rampRate: 0 }).r;
    expect(still.moving).toBe(0);
    expect(shown(still)).toEqual(expect.arrayContaining(['magnet-still', 'rod-still', 'inductance-steady']));
    for (const id of ['faraday', 'rod', 'inductance']) expect(shown(still)).not.toContain(id);
  });

  it('the exam-form worked lines add up', () => {
    expect(100 * 0.5 * 0.01).toBeCloseTo(0.5, 12);
    expect(0.5 / 0.25).toBeCloseTo(2, 12);
    expect(lab.examForm!.map((x) => x.md).join(' ')).toContain('2.0');
  });
});
