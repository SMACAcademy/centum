// Ported from Lumen apps/web/components/activities/ExplainPanel.tsx@2f04f77. Centum: {{quantity}} is filled with the
// live value and the text goes through Centum's RichText (maths in KaTeX); Lumen's connections and real-world lists
// are not part of a Centum lab.
'use client';

import { evaluateCondition } from '@centum/lab';
import { RichText } from '@/ui/rich/RichText';
import { formatQuantity } from '../format';
import { useLab } from '../lab-context';
import { useLabSnapshot } from '../useLabSession';

/** Context-sensitive explanation: sections appear when their condition holds. */
export function ExplainPanel() {
  const { spec, session, ui, quantities } = useLab();
  const snap = useLabSnapshot(session);
  const ctx = { results: snap.results, mode: ui.mode };
  const sections = spec.activities.explain.filter((s) => !s.when || evaluateCondition(s.when, ctx));
  const fill = (body: string) =>
    body.replace(/\{\{(\w+)\}\}/g, (whole, id: string) => {
      const q = quantities.get(id);
      return q ? formatQuantity(q, snap.results, ui.angleUnit) : whole;
    });
  return (
    <div className="lab-activity" aria-live="polite">
      {sections.map((s) => (
        <section key={s.id} className="lab-card">
          <h4>{s.title}</h4>
          <RichText as="p" text={fill(s.body)} />
        </section>
      ))}
    </div>
  );
}
