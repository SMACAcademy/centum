'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/ui/primitives/Button';
import { autoBackupState, backupFolder, chooseFolder, resumeAutoBackup, supportsFolderBackup, turnOffAutoBackup } from './autoBackup';
import { deviceGet } from './deviceDb';
import type { AutoBackupState } from './reminder';

interface View {
  state: AutoBackupState;
  folder: string | null;
  lastBackupAt: number | null;
}

async function read(): Promise<View> {
  const [state, folder, lastBackupAt] = await Promise.all([autoBackupState(), backupFolder(), deviceGet<number>('lastBackupAt')]);
  return { state, folder: folder?.name ?? null, lastBackupAt: lastBackupAt ?? null };
}

/**
 * Settings → Back up: auto-backup into a folder (plan 1D Task 7). Shown only where the browser can write to a folder
 * the learner picks (Chromium on a computer); elsewhere the weekly reminder on Home does the job.
 */
export function AutoBackupPanel() {
  const [supported, setSupported] = useState(false);
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    if (!supportsFolderBackup(window)) return;
    setSupported(true);
    void read().then(setView);
  }, []);

  if (!supported || !view) return null;
  const refresh = () => void read().then(setView);

  return (
    <div className="stack auto-backup">
      <h3>Auto-backup</h3>
      {view.state === 'off' && (
        <>
          <p className="soft">Auto-backup saves a copy of every profile on this device into a folder you pick, after each session.</p>
          <div className="row-wrap">
            <Button variant="secondary" onClick={() => void chooseFolder(window).then(refresh)}>
              Choose a folder
            </Button>
          </div>
        </>
      )}
      {view.state === 'on' && (
        <>
          <p role="status">
            Auto-backup is on, saving into “{view.folder}”.
            {view.lastBackupAt !== null && <span className="soft"> Last saved {new Date(view.lastBackupAt).toLocaleString()}.</span>}
          </p>
          <div className="row-wrap">
            <Button variant="ghost" onClick={() => void turnOffAutoBackup().then(refresh)}>
              Stop auto-backup
            </Button>
          </div>
        </>
      )}
      {view.state === 'needs-permission' && (
        <>
          <p role="status">Auto-backup is paused: the browser needs your permission to use “{view.folder}” again.</p>
          <div className="row-wrap">
            <Button variant="primary" onClick={() => void resumeAutoBackup().then(refresh)}>
              Resume auto-backup
            </Button>
            <Button variant="ghost" onClick={() => void turnOffAutoBackup().then(refresh)}>
              Stop auto-backup
            </Button>
          </div>
        </>
      )}
      {view.state === 'failing' && (
        <>
          <p role="alert">Auto-backup could not save into “{view.folder}”. It may have been moved or deleted. Choose a folder again.</p>
          <div className="row-wrap">
            <Button variant="primary" onClick={() => void chooseFolder(window).then(refresh)}>
              Choose a folder again
            </Button>
            <Button variant="ghost" onClick={() => void turnOffAutoBackup().then(refresh)}>
              Stop auto-backup
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
