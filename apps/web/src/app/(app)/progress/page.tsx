import type { Metadata } from 'next';
import { ProgressPage } from '@/ui/progress/ProgressPage';

export const metadata: Metadata = { title: 'Progress · Centum' };

export default function Page() {
  return <ProgressPage />;
}
