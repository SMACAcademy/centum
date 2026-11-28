'use client';

import { requestPersistence } from '@centum/progress-store';
import { useEffect, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { downloadBackup } from '@/ui/backup/download';
import { Button } from '@/ui/primitives/Button';
import { Icon } from '@/ui/primitives/Icon';

const PERSIST_TEXT = {
  granted: 'This browser will keep your data unless you clear it yourself.',
  denied: 'This browser may clear your data when space runs low. Back up regularly.',
  unsupported: 'This browser cannot promise to keep your data. Back up regularly.',
} as const;

/** Whether the browser already promised to keep this site's data (asked once after the first finished level, plan 1D Task 7). */
async function persistedNow(): Promise<keyof typeof PERSIST_TEXT> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persisted) return 'unsupported';
    return (await navigator.storage.persisted()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

/** Download a backup file, and ask the browser to keep this device's data. */
export function BackupPanel() {
  const { store, active, learners } = useStore();
  const [persist, setPersist] = useState<keyof typeof PERSIST_TEXT | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void persistedNow().then(setPersist);
  }, []);

  async function backUp(learnerId: string | undefined) {
    if (!store) return;
    setError(null);
    try {
      await downloadBackup(store, learnerId);
    } catch {
      setError('The backup could not be made just now. Try again, or reload the page and try again.');
    }
  }

  return (
    <div className="stack">
      <p className="soft">
        Your progress lives only in this browser on this device. Clearing site data erases it. A backup file moves it to another browser or computer.
      </p>
      <div className="row-wrap">
        <Button variant="primary" onClick={() => void backUp(active?.id)} disabled={!store || !active}>
          <Icon name="download" /> Back up {active ? `${active.nickname}'s` : 'this'} progress
        </Button>
        {learners.length > 1 && (
          <Button variant="secondary" onClick={() => void backUp(undefined)} disabled={!store}>
            <Icon name="download" /> Back up all profiles ({learners.length})
          </Button>
        )}
        {persist !== 'granted' && (
          <Button variant="ghost" onClick={() => void requestPersistence().then(setPersist)}>
            Keep my data on this device
          </Button>
        )}
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {persist && (
        <p className="soft small" role="status">
          {PERSIST_TEXT[persist]}
        </p>
      )}
    </div>
  );
}
