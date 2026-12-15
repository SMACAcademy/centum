import { fact } from '@centum/facts';
import { bindingEnergy } from '@centum/modern-sim';
import { describe, expect, it } from 'vitest';
import { GIVEN, NUCLIDES, U_STATED, change, given, massFromPerNucleon, nuc, numeric, readNumbers, sci, show } from './kit';

/** The authoring kit for XII-13 generators (plan 2D Task 4). */
describe('show and sci', () => {
  it.each([
    [3.6, 2, '3.6', '3.6'],
    [2.294e17, 3, '2.29 × 10¹⁷', '2.29\\times10^{17}'],
    [0.030377, 4, '0.03038', '0.03038'],
    [173.28, 4, '173.3', '173.3'],
  ])('show(%d, %d) displays %s', (x, sig, display, tex) => {
    expect(show(x, sig).display).toBe(display);
    expect(show(x, sig).tex).toBe(tex);
  });

  it('sci writes a power of ten with the mantissa to the places asked', () => {
    expect(sci(3e8, 0)).toBe('3 × 10⁸');
    expect(sci(1.660539e-27, 2)).toBe('1.66 × 10⁻²⁷');
  });
});

describe('the constants a prompt states', () => {
  it('each line is built from @centum/facts and reads back as the value a learner would use', () => {
    expect(GIVEN.uMeV).toBe('1 u = 931.5 MeV/c²');
    expect(GIVEN.mH).toBe('m(¹H) = 1.007825 u');
    expect(GIVEN.mn).toBe('mₙ = 1.008665 u');
    expect(GIVEN.mp).toBe('mₚ = 1.00727 u');
    expect(GIVEN.c).toBe('c = 3 × 10⁸ m/s');
    expect(GIVEN.u).toBe('1 u = 1.66 × 10⁻²⁷ kg');
    expect(GIVEN.MeV).toBe('1 MeV = 1.6 × 10⁻¹³ J');
    expect(GIVEN.R0).toBe('R₀ = 1.2 fm');
    expect(GIVEN.NA).toBe('N_A = 6.023 × 10²³ per mole');
    expect(readNumbers(GIVEN.uMeV)).toEqual([1, fact('u_MeV').value]);
    expect(readNumbers(GIVEN.mH)).toEqual([fact('mH_u').value]);
    expect(readNumbers(GIVEN.mn)).toEqual([fact('mn_u').value]);
    expect(readNumbers(GIVEN.mp)).toEqual([fact('mp_u').value]);
    expect(readNumbers(GIVEN.c)).toEqual([fact('c').value]);
    expect(readNumbers(GIVEN.u)).toEqual([1, U_STATED]);
    expect(U_STATED).toBeCloseTo(fact('u').value, 29);
    expect(readNumbers(GIVEN.NA)).toEqual([fact('NA').value]);
  });

  it('given() joins them into one sentence, in the order asked', () => {
    expect(given('uMeV')).toBe('Take 1 u = 931.5 MeV/c².');
    expect(given('mH', 'mn', 'uMeV')).toBe('Take m(¹H) = 1.007825 u, mₙ = 1.008665 u and 1 u = 931.5 MeV/c².');
  });
});

describe('nuclide notation', () => {
  it('writes A and Z as TeX scripts, which readNumbers skips; helium is \\text{He} like any symbol', () => {
    expect(nuc('U', 235, 92)).toBe('$^{235}_{92}\\text{U}$');
    expect(nuc('He', 4, 2)).toBe('$^{4}_{2}\\text{He}$');
    expect(readNumbers(`A ${nuc('U', 235, 92)} nucleus of mass 235.04393 u`)).toEqual([235.04393]);
  });
});

describe('the nuclide table', () => {
  it('every atomic mass gives the binding energy per nucleon a standard table gives, to 0.02 MeV', () => {
    const expected: Record<string, number> = { 'He-4': 7.07, 'Li-7': 5.61, 'Be-9': 6.46, 'C-12': 7.68, 'Na-23': 8.11, 'Al-27': 8.33, 'Ca-40': 8.55, 'Ni-62': 8.79, 'U-238': 7.57 };
    for (const [name, perNucleon] of Object.entries(expected)) {
      const n = NUCLIDES.find((x) => x.name === name)!;
      expect(Math.abs(bindingEnergy(n).perNucleonMeV - perNucleon), name).toBeLessThan(0.02);
    }
  });
});

describe('massFromPerNucleon: an atomic mass built from a stated binding energy per nucleon', () => {
  it('gives back that binding energy per nucleon through the checker’s E = mc² route', () => {
    const mass = massFromPerNucleon(26, 56, 8.79);
    expect(bindingEnergy({ Z: 26, A: 56, mass }).perNucleonMeV).toBeCloseTo(8.79, 3);
  });
});

describe('numeric: wrong values', () => {
  const base = { prompt: 'p', hints: ['h'], working: [{ title: 't', text: 'x' }], explanation: 'e', sig: 3, unit: 'J' };

  it('keeps distinct wrong values however small: energies in J and masses in kg are not repeats of each other (examiner R2-02)', () => {
    // One fission in joules (2.77 × 10⁻¹¹ J) with two slips 1000 times apart, both far below 10⁻⁹.
    const q = numeric({
      ...base,
      exact: 2.773e-11,
      errors: [
        { value: 2.773e-17, mistake: 'eV for MeV', why: 'w', misconceptionId: 'a' },
        { value: 2.976e-14, mistake: 'u as MeV', why: 'w', misconceptionId: 'b' },
      ],
    })!;
    expect(q.errors.map((e) => e.value)).toEqual([2.773e-17, 2.976e-14]);
  });

  it('still drops a true repeat and a value within 2% of the answer', () => {
    const q = numeric({
      ...base,
      exact: 4.2e9,
      errors: [
        { value: 1.4e18, mistake: 'one', why: 'w', misconceptionId: 'a' },
        { value: 1.4e18 * (1 + 1e-12), mistake: 'same', why: 'w', misconceptionId: 'b' },
        { value: 4.21e9, mistake: 'close', why: 'w', misconceptionId: 'c' },
      ],
    })!;
    expect(q.errors.map((e) => e.mistake)).toEqual(['one']);
  });
});

describe('change: a factor as an MCQ option', () => {
  it('reads 1, whole factors and their reciprocals', () => {
    expect(change(1)).toBe('It stays the same');
    expect(change(2.0000000001)).toBe('It becomes 2 times as large');
    expect(change(1 / 3)).toBe('It falls to 1/3 of its value');
  });
});
