import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { withBase } from '@/config/basePath';
import { StoreProvider } from '@/state/StoreProvider';
import { TestHooks } from '@/test/TestHooks';
import { BackupKeeper } from '@/ui/backup/BackupKeeper';
import { UpdateStrip } from '@/ui/pwa/UpdateStrip';
import { themeScript } from '@/ui/theme/themeScript';
import './globals.css';

export const metadata: Metadata = {
  title: 'Centum',
  description: 'Learn it, practise it, score a centum. Class 11 and 12 Physics, Chemistry, Maths and Biology.',
  // Next does not add the base path to the manifest link (master prompt §8.2), so withBase does. The Apple icon is
  // app/apple-icon.png (a copy of public/icons/apple-touch-icon.png), which Next links with the base path itself.
  manifest: withBase('/manifest.webmanifest'),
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
          <BackupKeeper />
          <TestHooks />
        </StoreProvider>
      </body>
    </html>
  );
}
