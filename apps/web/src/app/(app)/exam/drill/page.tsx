import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FormulaDrill } from '@/ui/exam/FormulaDrill';

export const metadata: Metadata = { title: 'Formula drill · Centum' };

/** `/exam/drill/?chapter=<chapterId>`. The chapter comes from the query string, so the export never depends on which chapters exist. */
export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <FormulaDrill />
    </Suspense>
  );
}
