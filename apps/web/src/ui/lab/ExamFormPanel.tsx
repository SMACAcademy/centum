'use client';

import { RichText } from '@/ui/rich/RichText';
import { useLab } from './lab-context';

/** The exam form of what the picture shows (formula, substitution, answer with unit), beside the picture on a laptop. */
export function ExamFormPanel() {
  const { spec, mode } = useLab();
  // A lab with several scenes gives each its own worked form; items naming no mode show in every scene.
  const items = spec.examForm.filter((item) => !item.modes || item.modes.includes(mode.id));
  if (items.length === 0) return null;
  return (
    <section className="lab-panel lab-exam" aria-label="Exam form">
      <h3>In the exam</h3>
      {items.map((item, i) => (
        <div key={`${i}-${item.title}`} className="lab-exam-item">
          <p className="label">{item.title}</p>
          <RichText as="div" text={item.md} />
        </div>
      ))}
    </section>
  );
}
