import { CHAPTERS } from '@centum/content';
import { STAGED } from '@centum/content/staged';
import type { LabSpec, Quantity, Results } from '@centum/lab';
import { UNITS } from '@centum/units';
import { describe, expect, it } from 'vitest';
import { fillQuantities } from './format';
import { LAB_MODELS } from './registry';

/**
 * Plan 2B final review (I2, M4): every Explain card of every lab, filled with its model's real results for each option
 * of each choice control, shows no unit twice and leaves no placeholder unfilled. Staged chapters are checked too (plan 2C),
 * so a lab is clean before its examiner sees it.
 */
const REAL = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];
describe('Explain text in every lab', () => {
  it('never doubles a unit and never leaves a {{placeholder}}', async () => {
    const problems: string[] = [];
    const checked: string[] = [];
    for (const chapter of REAL) {
      const { pack } = await chapter.load();
      for (const lab of (pack.labs ?? []) as LabSpec[]) {
        checked.push(lab.id);
        const { model } = await LAB_MODELS[lab.simulation.model]!();
        const quantities = new Map<string, Quantity>(lab.quantities.map((q) => [q.id, q]));
        const base = { ...model.defaultParams, ...lab.simulation.params } as Record<string, unknown>;
        const settings: Record<string, unknown>[] = [base];
        for (const v of lab.variables) {
          if (v.control.type !== 'choice' || v.binding.kind !== 'param') continue;
          for (const option of v.control.options) settings.push({ ...base, [v.binding.key]: option.value });
        }
        for (const params of settings) {
          const results = model.derive(model.initialize(params as never), params as never) as Results;
          for (const card of lab.activities.explain) {
            const text = fillQuantities(card.body, quantities, results, 'deg');
            if (text.includes('{{')) problems.push(`${lab.id} ${card.id}: unfilled placeholder`);
            for (const q of quantities.values()) {
              const unit = q.unit ? UNITS[q.unit].symbol : '';
              if (!unit) continue;
              // A whole unit twice in a row: not part of a word ("turns stop" is not "s s").
              const esc = unit.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
              if (new RegExp(`(^|[^\\p{L}\\p{N}])${esc} ${esc}(?![\\p{L}\\p{N}])`, 'u').test(text)) problems.push(`${lab.id} ${card.id}: "${unit} ${unit}"`);
            }
          }
        }
      }
    }
    expect(checked).toEqual(expect.arrayContaining(STAGED.map((c) => expect.stringMatching(new RegExp(String.raw`^${c.id}\.lab\.`)))));
    expect([...new Set(problems)]).toEqual([]);
  }, 60_000);
});
