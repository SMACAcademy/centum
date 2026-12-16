import type { Metadata } from 'next';
import { ExamRun } from '@/ui/exam/ExamRun';

export const metadata: Metadata = { title: 'Test · Centum' };

/** `/exam/run/`: the learner's test in progress, saved on this device. */
export default function Page() {
  return <ExamRun />;
}
