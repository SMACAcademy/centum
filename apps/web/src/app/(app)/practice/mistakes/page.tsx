import type { Metadata } from 'next';
import { MistakesPage } from '@/ui/mistakes/MistakesPage';

export const metadata: Metadata = { title: 'Mistakes · Centum' };

export default function Page() {
  return <MistakesPage />;
}
