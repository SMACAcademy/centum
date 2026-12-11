import type { NumericQuestion } from '@centum/content-schema';
import * as emSim from '@centum/em-sim';
import { buildQuestion, type Template } from '@centum/generators';
import { describe, expect, it, vi } from 'vitest';
import { templates } from './templates';

/**
 * Plan 2C follow-ups for XII-1 (docs/plans/rulings-2c-followups.md). em-sim is wrapped so a test can see which of its
 * routes a `verify` goes through; every wrapped call still runs em-sim's own code.
 */
vi.mock('@centum/em-sim', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@centum/em-sim')>();
  return { ...actual, surfaceFlux: vi.fn(actual.surfaceFlux) };
});

const CH = 'phy12-01';
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const byId = (name: string): Template<NumericQuestion> => {
  const t = templates.find((x) => x.id === `${CH}.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t as Template<NumericQuestion>;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question as NumericQuestion;

describe('plane-flux: verify integrates E·dA through em-sim, not Φ = EA cos θ again (follow-up 1)', () => {
  it('verify calls em-sim surfaceFlux with the field as a vector and the card normal, and accepts every seed', () => {
    const t = byId('plane-flux');
    for (const seed of SEEDS) {
      const q = build('plane-flux', seed);
      vi.mocked(emSim.surfaceFlux).mockClear();
      expect(t.verify!(q), q.prompt).toBe(true);
      expect(vi.mocked(emSim.surfaceFlux), q.prompt).toHaveBeenCalled();
    }
  });

  it('verify rejects a key worked with the angle taken from the wrong reference', () => {
    const t = byId('plane-flux');
    let tried = 0;
    for (const seed of SEEDS) {
      const q = build('plane-flux', seed);
      if (!/makes (60|30)°/.test(q.prompt)) continue;
      // The angle with the normal is 60° here; a key worked with sin 60° in place of cos 60° holds √3 times as much.
      const wrong = q.exact! * Math.sqrt(3);
      expect(t.verify!({ ...q, exact: wrong, answer: Number(wrong.toPrecision(3)) }), q.prompt).toBe(false);
      tried++;
    }
    expect(tried).toBeGreaterThan(5);
  });
});

describe('line-field: the direction follows the sign of λ the prompt states (follow-up 3)', () => {
  const K9 = 9e9;
  const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

  it('the prompt states the sign of λ, both signs occur, and the answer step points outward for + and inward for −', () => {
    const signs = new Set<string>();
    for (const seed of seeds) {
      const q = build('line-field', seed);
      const m = /(positive|negative) charge spread evenly along it, λ = ([+−])(\d+) (µC|nC)\/m\./.exec(q.prompt);
      expect(m, q.prompt).not.toBeNull();
      const [, word, sign] = m!;
      expect(word === 'positive', `${q.prompt}: the word and the sign agree`).toBe(sign === '+');
      signs.add(sign!);
      const answer = q.working.find((w) => w.title === 'Answer')!.text;
      expect(answer, q.prompt).toMatch(sign === '+' ? /radially outward, away from the wire/ : /radially inward, towards the wire/);
      expect(q.answer, 'the question asks for a size').toBeGreaterThan(0);
    }
    expect(signs).toEqual(new Set(['+', '−']));
  });

  it('verify checks the direction against em-sim: an answer step pointing the wrong way is rejected', () => {
    const t = byId('line-field');
    for (const seed of seeds.slice(0, 40)) {
      const q = build('line-field', seed);
      expect(t.verify!(q), q.prompt).toBe(true);
      const flip = (text: string) => (text.includes('outward') ? text.replace('outward, away from', 'inward, towards') : text.replace('inward, towards', 'outward, away from'));
      const flipped = { ...q, working: q.working.map((w) => (w.title === 'Answer' ? { ...w, text: flip(w.text) } : w)) };
      expect(t.verify!(flipped), q.prompt).toBe(false);
    }
  });

  it('every answer and wrong option is the exact result of its named mistake, worked from the printed prompt', () => {
    for (const seed of seeds) {
      const q = build('line-field', seed);
      const [, , size, unit, r] = /λ = ([+−])(\d+) (µC|nC)\/m\. What is the size of its electric field at a point (\d+) cm from the wire/.exec(q.prompt) ?? [];
      const lam = Number(size) * (unit === 'nC' ? 1e-9 : 1e-6);
      const rm = Number(r) / 100;
      const close = (a: number, b: number) => Math.abs(a - b) <= 1e-12 * Math.abs(b);
      expect(close(q.exact!, (2 * K9 * lam) / rm), q.prompt).toBe(true);
      const want: Record<string, number> = {
        'Used kλ/r': (K9 * lam) / rm,
        'Divided by r²': (2 * K9 * lam) / rm ** 2,
        'Left r in centimetres': (2 * K9 * lam) / Number(r),
      };
      for (const e of q.errors) {
        expect(want[e.mistake], `${q.prompt}: ${e.mistake}`).toBeDefined();
        expect(close(e.value, want[e.mistake]!), `${q.prompt}: ${e.mistake}`).toBe(true);
      }
    }
  });
});

describe('electron-count: the whole-number check can fail (follow-up 2)', () => {
  it('verify accepts every generated seed', () => {
    const t = byId('electron-count');
    for (const seed of SEEDS) expect(t.verify!(build('electron-count', seed))).toBe(true);
  });

  it('verify rejects a deliberately wrong candidate whose count is not a whole number, though its key matches its charge', () => {
    const t = byId('electron-count');
    const q = build('electron-count', 1);
    // 2 × 10⁻¹⁹ C is 1.25 electrons' worth of charge: no body carries it. The candidate keeps q = ne exactly.
    const prompt = q.prompt.replace(/\$-?[\d.]+\\times10\^\{-?\d+\}\$ C/, '$2\\times10^{-19}$ C');
    expect(prompt).not.toBe(q.prompt);
    expect(t.verify!({ ...q, prompt, exact: 1.25, answer: 1.25, display: '1.25' })).toBe(false);
  });

  it('verify rejects a candidate whose count does not match its charge', () => {
    const t = byId('electron-count');
    const q = build('electron-count', 2);
    expect(t.verify!({ ...q, exact: q.exact! * 10, answer: q.answer * 10 })).toBe(false);
  });
});
