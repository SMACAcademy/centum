import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Offline · Centum' };

/**
 * What the service worker shows for a page that is not saved on this device while there is no connection (plan 1D
 * Task 4). It needs no data and no script beyond the shell.
 */
export default function OfflinePage() {
  return (
    <main className="offline-page">
      <h1>You are offline</h1>
      <p>This page has not been saved on this device yet.</p>
      <p>
        When you are online, open <strong>Me and settings → Offline</strong> to save Physics for offline use.
      </p>
      <p>
        <Link href="/home/">Go to Home</Link>
      </p>
    </main>
  );
}
