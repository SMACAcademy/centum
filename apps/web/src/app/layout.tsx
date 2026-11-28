import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { withBase } from '@/config/basePath';
import { StoreProvider } from '@/state/StoreProvider';
import { TestHooks } from '@/test/TestHooks';
import { UpdateStrip } from '@/ui/pwa/UpdateStrip';
import { themeScript } from '@/ui/theme/themeScript';
import './globals.css';

export const metadata: Metadata = {
  title: 'Centum',
  description: 'Learn it, practise it, score a centum. Class 11 and 12 Physics, Chemistry, Maths and Biology.',
  // Next does not add the base path to these (master prompt §8.2), so withBase does.
  manifest: withBase('/manifest.webmanifest'),
  icons: { apple: withBase('/icons/apple-touch-icon.png') },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b1020' },
    { media: '(prefers-color-scheme: light)', color: '#f6f7fb' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set by the inline script before first paint, so React must not complain that it differs.
    <html lang="en" data-theme="dark" data-motion="full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <StoreProvider>
          <UpdateStrip />
          {children}
          <TestHooks />
        </StoreProvider>
      </body>
    </html>
  );
}
