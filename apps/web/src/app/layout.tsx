import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Centum',
  description: 'Learn it, practise it, score a centum. Class 11 and 12 Physics, Chemistry, Maths and Biology.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
