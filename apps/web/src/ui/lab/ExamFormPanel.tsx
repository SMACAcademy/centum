'use client';

import { RichText } from '@/ui/rich/RichText';
import { useLab } from './lab-context';

/** The exam form of what the picture shows (formula, substitution, answer with unit), beside the picture on a laptop. */
export function ExamFormPanel() {
  const { spec } = useLab();
  return (
    <section className="lab-panel lab-exam" aria-label="Exam form">
      <h3>In the exam</h3>
      {spec.examForm.map((item) => (
        <div key={item.title} className="lab-exam-item">
          <p className="label">{item.title}</p>
          <RichText as="div" text={item.md} />
        </div>
      ))}
    </section>
  );
}
