import type { Metadata } from 'next';
import { LearnPage } from '@/ui/learn/LearnPage';

export const metadata: Metadata = { title: 'Learn · Centum' };

export default function Page() {
  return <LearnPage />;
}
