import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ConceptScreen } from '@/ui/learn/ConceptScreen';

export const metadata: Metadata = { title: 'Concept · Centum' };

/** `/learn/concept/?chapter=<id>&concept=<conceptId>`: a query route, so the export never depends on which concepts exist. */
export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <ConceptScreen />
    </Suspense>
  );
}
