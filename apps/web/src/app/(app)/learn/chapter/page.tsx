import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ChapterPage } from '@/ui/learn/ChapterPage';

export const metadata: Metadata = { title: 'Chapter · Centum' };

export default function Page() {
  return (
    <Suspense fallback={<p className="soft">Loading…</p>}>
      <ChapterPage />
    </Suspense>
  );
}
