import type { Metadata } from 'next';
import { HomePage } from '@/ui/home/HomePage';

export const metadata: Metadata = { title: 'Home · Centum' };

export default function Page() {
  return <HomePage />;
}
