'use client';

import { Button } from '@/ui/primitives/Button';

/** Shown instead of "Opening Centum…" when the store could not be opened or first read (1A review M8). */
export function OpenFailed() {
  return (
    <main className="gate">
      <p className="field-error" role="alert">
        Centum could not open your progress on this device. Reload the page to try again. If it keeps happening, this
        browser&apos;s storage may be full or blocked.
      </p>
      <Button variant="primary" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </main>
  );
}
