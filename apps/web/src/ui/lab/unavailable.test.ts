import type { Quantity, Results } from '@centum/lab';
import { rayOpticsModel, waveOpticsModel } from '@centum/physics-models';
import { CHAPTERS } from '@centum/content';
import { beforeAll, describe, expect, it } from 'vitest';
import { fillQuantities, formatQuantity } from './format';

/**
 * Plan 2A final review, Important 1: a readout must never show a stand-in number as physics. The model reports an
 * image at infinity, a plane mirror's focal length, a refracted ray under total internal reflection and a ray trapped
 * in a prism as 0; the lab spec now says what to show instead, and the formatter shows it (readout and announcer).
 */
const q = (over: Partial<Quantity>): Quantity => ({ id: 'v', symbol: 'v', name: 'v', meaning: 'm', result: 'v', format: { kind: 'number', digits: 1 }, color: 'cosine', ...over }) as Quantity;

describe('formatQuantity with an unavailable rule', () => {
  it('shows the rule’s text when its condition holds, and the number otherwise', () => {
    const quantity = q({ unavailable: [{ when: { type: 'compare', quantity: 'atInfinity', op: 'eq', value: 1 }, text: 'at infinity' }] });
    expect(formatQuantity(quantity, { v: 0, atInfinity: 1 } as Results, 'deg')).toBe('at infinity');
    expect(formatQuantity(quantity, { v: -30, atInfinity: 0 } as Results, 'deg')).toBe('−30.0');
  });
});

type Lab = { quantities: Quantity[] };
let rayLab: Lab;
let waveLab: Lab;
beforeAll(async () => {
  rayLab = (await CHAPTERS.find((c) => c.id === 'phy12-09')!.load()).pack.labs![0] as unknown as Lab;
  waveLab = (await CHAPTERS.find((c) => c.id === 'phy12-10')!.load()).pack.labs![0] as unknown as Lab;
}, 30_000);
const rayQuantity = (result: string) => rayLab.quantities.find((x) => x.result === result)!;
const ray = (state: Record<string, number>, params: Record<string, unknown>) =>
  rayOpticsModel.derive({ ...rayOpticsModel.initialize(rayOpticsModel.defaultParams), ...state } as never, { ...rayOpticsModel.defaultParams, ...params } as never) as unknown as Results;
const shown = (result: string, r: Results) => formatQuantity(rayQuantity(result), r, 'deg');

describe('XII-9 lab readouts never show a stand-in zero', () => {
  it('object at the focus: v, m and h′ are not 0', () => {
    const r = ray({ u: -15 }, { element: 'concave-mirror', radius: 30 });
    for (const key of ['v', 'm', 'imageHeight']) expect(shown(key, r), key).not.toMatch(/^-?0(\.0+)?( cm)?$/);
  });

  it('plane mirror: f is not 0', () => {
    expect(shown('f', ray({ u: -30 }, { element: 'plane-mirror' }))).not.toMatch(/^-?0(\.0+)? cm$/);
  });

  it('lenses in contact with no power: f is not 0', () => {
    const r = ray({ u: -30 }, { element: 'convex-lens', radius: 20, index: 1.5, partner: -5 });
    expect(shown('f', r)).not.toMatch(/^-?0(\.0+)? cm$/);
  });

  it('total internal reflection: r is not 0°', () => {
    const r = ray({ incidence: 60 }, { element: 'surface', medium: 'glass', direction: 'out' });
    expect(r.tir).toBe(1);
    expect(shown('refraction', r)).not.toMatch(/^0(\.0+)?\s?°$/);
  });

  it('a ray trapped in the prism: δ and e are not 0°', () => {
    const r = ray({ prismIncidence: 12 }, { prismAngle: 75, index: 1.9 });
    expect(r.emerges).toBe(0);
    expect(shown('deviation', r)).not.toMatch(/^0(\.0+)?\s?°$/);
    expect(shown('emergence', r)).not.toMatch(/^0(\.0+)?\s?°$/);
  });
});

describe('XII-10 lab readouts with no fringes', () => {
  it('with one slit or separate lamps, β is not shown as a fringe width', () => {
    for (const slits of ['one', 'lamps']) {
      const r = waveOpticsModel.derive(waveOpticsModel.initialize(waveOpticsModel.defaultParams) as never, { ...waveOpticsModel.defaultParams, slits } as never) as unknown as Results;
      const beta = waveLab.quantities.find((x) => x.result === 'fringeWidth');
      if (beta) expect(formatQuantity(beta, r, 'deg'), slits).toMatch(/no fringes/i);
    }
  });
});

describe('fillQuantities: explanation text never doubles a unit (plan 2B, found by the XII-5 author)', () => {
  const u = q({ id: 'u', result: 'u', unit: 'cm' as Quantity['unit'], unavailable: [{ when: { type: 'compare', quantity: 'atInfinity', op: 'eq', value: 1 }, text: 'at infinity' }] });
  const quantities = new Map([['u', u]]);
  it('a placeholder followed by its own unit shows the unit once', () => {
    expect(fillQuantities('u = {{u}} cm, so', quantities, { u: -30, atInfinity: 0 } as Results, 'deg')).toBe('u = −30.0 cm, so');
  });
  it('a bare placeholder gets its unit from the formatter', () => {
    expect(fillQuantities('u = {{u}}.', quantities, { u: -30, atInfinity: 0 } as Results, 'deg')).toBe('u = −30.0 cm.');
  });
  it('an unavailable value drops the unit written after it', () => {
    expect(fillQuantities('v = {{u}} cm here', quantities, { u: 0, atInfinity: 1 } as Results, 'deg')).toBe('v = at infinity here');
  });
  it('leaves unknown placeholders alone', () => {
    expect(fillQuantities('{{nope}} cm', quantities, {} as Results, 'deg')).toBe('{{nope}} cm');
  });
});

describe('fillQuantities: units with spaces and placeholders in a row (plan 2B review I2, M4)', () => {
  const torque = q({ id: 't', result: 't', unit: 'N m' as Quantity['unit'] });
  const a = q({ id: 'a', result: 'a' });
  const b = q({ id: 'b', result: 'b' });
  const quantities = new Map([['t', torque], ['a', a], ['b', b]]);
  it('a unit with a space after its placeholder is shown once', () => {
    expect(fillQuantities('The torque is {{t}} N m: turning.', quantities, { t: 0.04 } as Results, 'deg')).toBe('The torque is 0.0 N m: turning.');
  });
  it('fills two placeholders in a row, and around a slash', () => {
    expect(fillQuantities('{{a}} {{b}} and {{a}}/{{b}}', quantities, { a: 1, b: 2 } as Results, 'deg')).toBe('1.0 2.0 and 1.0/2.0');
  });
});
