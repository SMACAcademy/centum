import type { Metadata } from 'next';
import { ComingSoon } from '@/ui/home/ComingSoon';

export const metadata: Metadata = { title: 'Exam · Centum' };

export default function Page() {
  return <ComingSoon area="exam" />;
}
