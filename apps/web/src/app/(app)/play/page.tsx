import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PlayScreen } from '@/ui/play/PlayScreen';

export const metadata: Metadata = { title: 'Play · Centum' };

/** `/play/?level=<levelId>`. The level comes from the query string, so the export never depends on which chapters exist. */
export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <PlayScreen />
    </Suspense>
  );
}
