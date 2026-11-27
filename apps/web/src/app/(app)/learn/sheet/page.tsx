import type { Metadata } from 'next';
import { Suspense } from 'react';
import { QuickSheetPage } from '@/ui/learn/QuickSheet';

export const metadata: Metadata = { title: 'Quick sheet · Centum' };

export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <QuickSheetPage />
    </Suspense>
  );
}
