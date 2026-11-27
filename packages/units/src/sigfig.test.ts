import { describe, expect, it } from 'vitest';
import { countSigFigs, isRoundingBoundary, roundSig } from './sigfig';

// Rules from the textbook's significant-figure section (house rules §3-4).
describe('countSigFigs', () => {
  it.each([
    ['2.308', 4],
    ['0.02308', 4],
    ['3.500', 4],
    ['0.06900', 4],
    ['123', 3],
    ['1.28e7', 3],
    ['6.023e23', 4],
    ['6.023 × 10^23', 4],
  ])('%s has %i significant figures', (text, figures) => {
    expect(countSigFigs(text)).toBe(figures);
  });
});

describe('roundSig', () => {
  it('rounds up when the dropped digit is more than 5 and down when less', () => {
    expect(roundSig(2.746, 3)).toBe(2.75);
    expect(roundSig(1.743, 3)).toBe(1.74);
  });

  it('uses the parity rule for an exact 5 by default', () => {
    expect(roundSig(2.745, 3, 'ncert')).toBe(2.74); // preceding digit even: drop
    expect(roundSig(2.735, 3, 'ncert')).toBe(2.74); // preceding digit odd: raise
    expect(roundSig(2.745, 3)).toBe(2.74);
  });

  it('can round half up when a question says so', () => {
    expect(roundSig(2.745, 3, 'half-up')).toBe(2.75);
  });

  it('handles large and small magnitudes', () => {
    expect(roundSig(299792458, 3)).toBe(300000000);
    expect(roundSig(0.000123456, 2)).toBe(0.00012);
  });
});

describe('isRoundingBoundary', () => {
  it('is true only when the first dropped digit is 5 and nothing follows', () => {
    expect(isRoundingBoundary(2.745, 3)).toBe(true);
    expect(isRoundingBoundary(2.746, 3)).toBe(false);
    expect(isRoundingBoundary(2.7451, 3)).toBe(false);
    expect(isRoundingBoundary(2.74, 3)).toBe(false);
  });
});
