import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ExamResult } from '@/ui/exam/ExamResult';

export const metadata: Metadata = { title: 'Test result · Centum' };

/** `/exam/result/?id=<examId>`. The result comes from the query string, so the export never depends on which tests exist. */
export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <ExamResult />
    </Suspense>
  );
}
