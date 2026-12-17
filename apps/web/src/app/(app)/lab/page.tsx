import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LabScreen } from '@/ui/lab/LabScreen';

export const metadata: Metadata = { title: 'Simulation · Centum' };

/** `/lab/?chapter=<id>&lab=<labId>&mode=<modeId>`: a query route, so the export never depends on which labs exist. */
export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <LabScreen />
    </Suspense>
  );
}
