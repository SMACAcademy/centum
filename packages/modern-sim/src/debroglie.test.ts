import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { accelerateThrough, deBroglieWavelength } from './index';

const h = fact('h').value;
const e = fact('e').value;
const me = fact('me').value;
const mp = fact('mp').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('deBroglieWavelength: λ = h/p from a momentum, a mass and speed, or a mass and kinetic energy', () => {
  it('the reprint’s worked values: a 0.12 kg ball at 20 m/s, an electron at 5.4 × 10⁶ m/s, a 150 g ball at 30 m/s', () => {
    expect(rel(deBroglieWavelength({ mass: 0.12, speed: 20 }), h / 2.4)).toBeLessThan(1e-12);
    expect(rel(deBroglieWavelength({ mass: 0.12, speed: 20 }), 2.76e-34)).toBeLessThan(2e-3);
    // The worked example takes m = 9.11 × 10⁻³¹ kg and gets 0.135 nm.
    expect(rel(deBroglieWavelength({ mass: 9.11e-31, speed: 5.4e6 }), 0.135e-9)).toBeLessThan(2e-3);
    expect(rel(deBroglieWavelength({ mass: 0.15, speed: 30 }), 1.47e-34)).toBeLessThan(3e-3);
  });

  it('from a momentum, and from a kinetic energy (the speed found by bisection on ½mv² = K)', () => {
    expect(rel(deBroglieWavelength({ momentum: 6.63e-24 }), 1e-10)).toBeLessThan(1e-12);
    // 100 eV electron: p = √(2 × 9.1e-31 × 1.6e-17) = 5.39629e-24 kg m/s, λ = 1.22862e-10 m.
    expect(rel(deBroglieWavelength({ mass: me, kineticEnergy: 100 * e }), h / Math.sqrt(2 * me * 100 * e))).toBeLessThan(1e-10);
  });

  it('rejects a momentum, mass, speed or energy that is not positive', () => {
    expect(() => deBroglieWavelength({ momentum: 0 })).toThrow(RangeError);
    expect(() => deBroglieWavelength({ mass: -1, speed: 2 })).toThrow(RangeError);
    expect(() => deBroglieWavelength({ mass: me, kineticEnergy: 0 })).toThrow(RangeError);
  });
});

describe('accelerateThrough: the particle integrated from rest across a potential difference', () => {
  it('an electron through 100 V: K = eV, v = √(2eV/m), λ = 0.1229 nm by hand', () => {
    const out = accelerateThrough({ voltage: 100 });
    expect(rel(out.kineticEnergy, 100 * e)).toBeLessThan(1e-9);
    expect(rel(out.speed, Math.sqrt((2 * 100 * e) / me))).toBeLessThan(1e-9);
    expect(rel(out.momentum, me * out.speed)).toBeLessThan(1e-12);
    expect(rel(out.wavelength, 1.22862e-10)).toBeLessThan(1e-5);
  });

  it('λ falls as 1/√V: four times the voltage halves it', () => {
    expect(rel(accelerateThrough({ voltage: 400 }).wavelength, accelerateThrough({ voltage: 100 }).wavelength / 2)).toBeLessThan(1e-9);
  });

  it('a proton through the same voltage: λp/λe = √(me/mp); an alpha (2e, 4mp) has 1/√8 of the proton’s', () => {
    const electron = accelerateThrough({ voltage: 100 }).wavelength;
    const proton = accelerateThrough({ voltage: 100, mass: mp, charge: e }).wavelength;
    const alpha = accelerateThrough({ voltage: 100, mass: 4 * mp, charge: 2 * e }).wavelength;
    expect(rel(proton / electron, Math.sqrt(me / mp))).toBeLessThan(1e-9);
    expect(rel(alpha / proton, 1 / Math.sqrt(8))).toBeLessThan(1e-9);
  });

  it('rejects a voltage, mass or charge that is not positive (sizes only)', () => {
    expect(() => accelerateThrough({ voltage: 0 })).toThrow(RangeError);
    expect(() => accelerateThrough({ voltage: 100, mass: 0 })).toThrow(RangeError);
    expect(() => accelerateThrough({ voltage: 100, charge: -e })).toThrow(RangeError);
  });
});
