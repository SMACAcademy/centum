import type { Metadata } from 'next';
import { ExamHome } from '@/ui/exam/ExamHome';

export const metadata: Metadata = { title: 'Exam · Centum' };

export default function Page() {
  return <ExamHome />;
}
