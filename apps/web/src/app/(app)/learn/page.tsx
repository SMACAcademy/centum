import type { Metadata } from 'next';
import { ComingSoon } from '@/ui/home/ComingSoon';

export const metadata: Metadata = { title: 'Learn · Centum' };

export default function Page() {
  return <ComingSoon area="learn" />;
}
