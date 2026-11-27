'use client';

import { backupFileName, exportBackup, requestPersistence } from '@centum/progress-store';
import { useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { Icon } from '@/ui/primitives/Icon';

const PERSIST_TEXT = {
  granted: 'This browser will keep your data unless you clear it yourself.',
  denied: 'This browser may clear your data when space runs low. Back up regularly.',
  unsupported: 'This browser cannot promise to keep your data. Back up regularly.',
} as const;

/** Download a backup file, and ask the browser to keep this device's data. */
export function BackupPanel() {
  const { store, active } = useStore();
  const [persist, setPersist] = useState<keyof typeof PERSIST_TEXT | null>(null);

  async function backUp() {
    if (!store) return;
    const file = await exportBackup(store, active?.id);
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = backupFileName(file);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div className="stack">
      <p className="soft">
        Your progress lives only in this browser on this device. Clearing site data erases it. A backup file moves it to another browser or computer.
      </p>
      <div className="row-wrap">
        <Button variant="primary" onClick={() => void backUp()} disabled={!store}>
          <Icon name="download" /> Back up now
        </Button>
        <Button variant="ghost" onClick={() => void requestPersistence().then(setPersist)}>
          Keep my data on this device
        </Button>
      </div>
      {persist && (
        <p className="soft small" role="status">
          {PERSIST_TEXT[persist]}
        </p>
      )}
    </div>
  );
}
