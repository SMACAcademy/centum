import { emfFromFlux } from './induction';
import { finite, positive } from './vec';

/**
 * Alternating current (plan 2B Task 3, Review Focus 3). Impedance is complex arithmetic, Z = R + j(ωL − 1/ωC),
 * and every rms value and the average power are then measured by sampling the instantaneous voltages and current
 * over one period, with Kirchhoff's voltage law checked at every sample. SI units: ohms, henries, farads, hertz,
 * volts (rms unless named peak), amperes, watts, radians.
 *
 * Phase convention: the source voltage is v = √2·Vrms·sin ωt and the current i = √2·Irms·sin(ωt − φ). `phase` is
 * φ = arg Z, the angle by which the voltage leads the current: φ > 0 is inductive (the current lags), φ < 0 is
 * capacitive (the current leads), φ = 0 is resistive or at resonance. A purely inductive circuit has φ = +π/2 and
 * a purely capacitive one −π/2, and both draw zero average power.
 */

interface Complex {
  re: number;
  im: number;
}
const div = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
};
const abs = (a: Complex) => Math.hypot(a.re, a.im);

/** The number of samples over one period: the mean of a sinusoid's square is exact for any count above two. */
const SAMPLES = 360;
const rms = (xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / xs.length);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

export interface AcSeries {
  /** |Z|, the size of the impedance, in ohms. */
  Z: number;
  /** The rms current. */
  Irms: number;
  /** The peak current, √2 times the rms current. */
  Ipeak: number;
  /** φ = arg Z in radians: how far the voltage leads the current (see the phase convention above). */
  phase: number;
  /** The measured average power over the rms volt-amperes: cos φ, from 0 (pure L or C) to 1 (R alone, or resonance). */
  powerFactor: number;
  /** The average power over one period, in watts (all of it in R). */
  power: number;
  /** The rms voltages across R, L and C (0 for an element the circuit does not have). They do not add up to Vrms. */
  VR: number;
  VL: number;
  VC: number;
  /** The reactances ωL and 1/ωC (0 for an element the circuit does not have). */
  XL: number;
  XC: number;
}

/**
 * A series R, L, C circuit (any of them may be left out: a missing element is simply not in the loop) across an
 * AC source of rms voltage Vrms and frequency f (hertz). A capacitor at f = 0 is refused: it blocks DC, and its
 * reactance is infinite there. A loop with no impedance at all is refused too.
 */
export function acSeries({ R = 0, L, C, Vrms, f }: { R?: number; L?: number; C?: number; Vrms: number; f: number }): AcSeries {
  finite('R', R);
  if (R < 0) throw new RangeError(`R cannot be negative (got ${R})`);
  if (L !== undefined) positive('L', L);
  if (C !== undefined) positive('C', C);
  positive('Vrms', Vrms);
  if (f === 0 && C !== undefined) throw new RangeError('a capacitor blocks DC: its reactance 1/ωC is infinite at f = 0, so no steady current flows');
  positive('f', f);
  const w = 2 * Math.PI * f;
  const XL = L === undefined ? 0 : w * L;
  const XC = C === undefined ? 0 : 1 / (w * C);
  const Z: Complex = { re: R, im: XL - XC };
  if (abs(Z) === 0) throw new RangeError('the loop has no impedance, so the current is unbounded');
  // The current phasor I = V / Z, with V = √2·Vrms at angle 0.
  const Vpeak = Math.SQRT2 * Vrms;
  const I = div({ re: Vpeak, im: 0 }, Z);
  const Ipeak = abs(I);
  const phase = Math.atan2(Z.im, Z.re);

  // One period of the instantaneous values. vL = L di/dt and vC = q/C, with q the integral of i (no steady charge).
  const v: number[] = [];
  const i: number[] = [];
  const vR: number[] = [];
  const vL: number[] = [];
  const vC: number[] = [];
  for (let k = 0; k < SAMPLES; k++) {
    const theta = (2 * Math.PI * k) / SAMPLES;
    const ik = Ipeak * Math.sin(theta - phase);
    v.push(Vpeak * Math.sin(theta));
    i.push(ik);
    vR.push(R * ik);
    vL.push(XL * Ipeak * Math.cos(theta - phase));
    vC.push(-XC * Ipeak * Math.cos(theta - phase));
  }
  const size = Vpeak + (XL + XC) * Ipeak;
  v.forEach((vk, k) => {
    if (Math.abs(vR[k]! + vL[k]! + vC[k]! - vk) > 1e-9 * size) throw new Error('Kirchhoff’s voltage law fails on a sample: the phasor solution is wrong');
  });
  const Irms = rms(i);
  const power = mean(v.map((vk, k) => vk * i[k]!));
  return { Z: abs(Z), Irms, Ipeak, phase, powerFactor: power / (rms(v) * Irms), power, VR: rms(vR), VL: rms(vL), VC: rms(vC), XL, XC };
}

/** The ω in (lo, hi) where the increasing g crosses zero, by bisection on ln ω; the bracket widens until it holds. */
function root(g: (w: number) => number, lo: number, hi: number): number {
  while (g(lo) > 0) lo /= 10;
  while (g(hi) < 0) hi *= 10;
  for (let k = 0; k < 400 && hi / lo - 1 > 1e-15; k++) {
    const mid = Math.sqrt(lo * hi);
    if (g(mid) < 0) lo = mid;
    else hi = mid;
  }
  return Math.sqrt(lo * hi);
}

export interface Resonance {
  /** The resonant frequency in hertz, and the angular one in rad/s. */
  f0: number;
  omega0: number;
  /** The quality factor f0/(f2 − f1): Infinity when R = 0. */
  Q: number;
  /** f2 − f1 in hertz. */
  bandwidth: number;
  /** ω2 − ω1 in rad/s (NCERT's 2Δω, with Q = ω0/2Δω). */
  omegaBandwidth: number;
  /** The half-power frequencies in hertz, where the current is 1/√2 of its peak: f1 below f0, f2 above. */
  f1: number;
  f2: number;
}

/**
 * Series resonance: f0 is found where the reactance ωL − 1/ωC changes sign, and the half-power frequencies where
 * it equals ∓R (so |Z| = √2·R), each by bisection, never from 1/2π√(LC) or ω0L/R. With R = 0 the bandwidth is 0
 * and Q is Infinity (an LC circuit, an Entrance extra).
 */
export function resonance({ L, C, R }: { L: number; C: number; R: number }): Resonance {
  positive('L', L);
  positive('C', C);
  finite('R', R);
  if (R < 0) throw new RangeError(`R cannot be negative (got ${R})`);
  const X = (w: number) => w * L - 1 / (w * C);
  const omega0 = root(X, 1, 1);
  const [w1, w2] = R === 0 ? [omega0, omega0] : [root((w) => X(w) + R, omega0, omega0), root((w) => X(w) - R, omega0, omega0)];
  const omegaBandwidth = w2 - w1;
  const hz = (w: number) => w / (2 * Math.PI);
  return { f0: hz(omega0), omega0, Q: R === 0 ? Infinity : omega0 / omegaBandwidth, bandwidth: hz(omegaBandwidth), omegaBandwidth, f1: hz(w1), f2: hz(w2) };
}

/**
 * An ideal transformer: no losses, and one core flux linking every turn of both coils. The flux per turn is the
 * one whose rate of change across the Np primary turns matches the applied rms voltage Vp; the secondary voltage is
 * then measured as Ns·dΦ/dt (a numerical derivative, emfFromFlux) sampled over one period. With the primary
 * current Ip, the secondary current follows from power in = power out. All values are rms; the secondary is in
 * phase with the primary (dot convention). `ratio` is Ns/Np: above 1 steps up, below 1 steps down.
 */
export function transformer({ Np, Ns, Vp, Ip }: { Np: number; Ns: number; Vp: number; Ip?: number }): { Vs: number; Is?: number; ratio: number; kind: 'step-up' | 'step-down' | 'one-to-one'; power?: number } {
  positive('Np', Np);
  positive('Ns', Ns);
  positive('Vp', Vp);
  if (Ip !== undefined) positive('Ip', Ip);
  // Any frequency gives the same result for an ideal transformer; 50 Hz is the mains.
  const w = 2 * Math.PI * 50;
  const fluxPerTurn = (t: number) => -((Math.SQRT2 * Vp) / (Np * w)) * Math.cos(w * t);
  const vp: number[] = [];
  const vs: number[] = [];
  for (let k = 0; k < 64; k++) {
    const t = (2 * Math.PI * k) / (64 * w);
    // The applied voltage balances the primary's back emf; the secondary's emf is its own −Ns dΦ/dt, read with the
    // dot convention so that it is in phase with the primary.
    vp.push(-emfFromFlux((s) => Np * fluxPerTurn(s), t, 1e-5));
    vs.push(-emfFromFlux((s) => Ns * fluxPerTurn(s), t, 1e-5));
  }
  if (Math.abs(rms(vp) - Vp) > 1e-6 * Vp) throw new Error('the core flux does not reproduce the primary voltage');
  const Vs = rms(vs);
  const kind = Ns > Np ? 'step-up' : Ns < Np ? 'step-down' : 'one-to-one';
  if (Ip === undefined) return { Vs, ratio: Ns / Np, kind };
  const power = Vp * Ip;
  return { Vs, Is: power / Vs, ratio: Ns / Np, kind, power };
}
