'use client';

import { importBackup, validateBackup, type BackupValidation } from '@centum/progress-store';
import { useId, useState, type ChangeEvent } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';

type Ready = Extract<BackupValidation, { ok: true }>;

/**
 * Restore from a backup file: choose it, see what it holds, then merge it into this device (the default; nothing
 * here is lost) or replace everything here with it (after a second confirmation). A wrong file changes nothing.
 */
export function RestorePanel() {
  const { store } = useStore();
  const inputId = useId();
  const [checked, setChecked] = useState<Ready | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [busy, setBusy] = useState(false);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    setChecked(null);
    setError(null);
    setDone(null);
    setConfirmReplace(false);
    const file = event.target.files?.[0];
    if (!file) return;
    const result = await validateBackup(await file.text());
    if (result.ok) setChecked(result);
    else setError(result.reason);
  }

  async function restore(mode: 'merge' | 'replace') {
    if (!store || !checked) return;
    setBusy(true);
    try {
      const { learnersAdded, eventsAdded } = await importBackup(store, checked.file, mode);
      const settings = await store.getSettings();
      const learners = await store.listLearners();
      if (!learners.some((l) => l.id === settings.activeLearnerId)) {
        await store.setSettings({ activeLearnerId: checked.file.learners[0]?.id ?? learners[0]?.id ?? null });
      }
      setDone(
        mode === 'merge'
          ? `Restored: ${learnersAdded} new ${learnersAdded === 1 ? 'profile' : 'profiles'} and ${eventsAdded} new ${eventsAdded === 1 ? 'record' : 'records'} added.`
          : 'Restored: this device now holds exactly what the backup holds.',
      );
      setChecked(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The backup could not be restored. Nothing was changed.');
    } finally {
      setBusy(false);
      setConfirmReplace(false);
    }
  }

  return (
    <div className="stack">
      <div className="field">
        <label htmlFor={inputId}>Choose a backup file</label>
        <input id={inputId} type="file" accept=".json,application/json" onChange={(e) => void choose(e)} />
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {done && (
        <p className="ok-note" role="status">
          {done}
        </p>
      )}
      {checked && (
        <div className="stack">
          <p>
            Backup from <time dateTime={checked.preview.exportedAt}>{new Date(checked.preview.exportedAt).toLocaleString()}</time>:
          </p>
          <ul className="plain-list">
            {checked.preview.learners.map((l) => (
              <li key={`${l.nickname}-${l.events}`}>
                {l.nickname} · Class {l.classLevel} · {l.events} {l.events === 1 ? 'record' : 'records'}
              </li>
            ))}
          </ul>
          <div className="row-wrap">
            <Button variant="primary" disabled={busy} onClick={() => void restore('merge')}>
              Merge into this device
            </Button>
            {confirmReplace ? (
              <Button variant="danger" disabled={busy} onClick={() => void restore('replace')}>
                Yes, replace everything here
              </Button>
            ) : (
              <Button variant="ghost" disabled={busy} onClick={() => setConfirmReplace(true)}>
                Replace everything
              </Button>
            )}
          </div>
          {confirmReplace && <p className="soft small">Replace removes every profile and record on this device that is not in the backup.</p>}
        </div>
      )}
    </div>
  );
}
