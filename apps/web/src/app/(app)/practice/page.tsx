import type { Metadata } from 'next';
import { PracticePage } from '@/ui/home/PracticePage';

export const metadata: Metadata = { title: 'Practice · Centum' };

export default function Page() {
  return <PracticePage />;
}
