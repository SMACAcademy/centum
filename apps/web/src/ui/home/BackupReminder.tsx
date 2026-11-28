'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { autoBackupState, chooseFolder, resumeAutoBackup } from '@/ui/backup/autoBackup';
import { SNOOZE_DAYS } from '@/ui/backup/config';
import { deviceGet, deviceSet } from '@/ui/backup/deviceDb';
import { downloadBackup } from '@/ui/backup/download';
import { shouldRemind, type AutoBackupState } from '@/ui/backup/reminder';
import { Button } from '@/ui/primitives/Button';
import { Card } from '@/ui/primitives/Card';

const DAY = 24 * 3600 * 1000;

/**
 * Home's gentle weekly "Back up now" (master prompt §8.3, plan 1D Task 7). It reads the active learner's progress
 * against this device's last backup; "Not now" hides it for a week. When auto-backup is paused it offers to resume
 * that instead, since nothing is being saved.
 */
export function BackupReminder() {
  const { store, active, events } = useStore();
  const [show, setShow] = useState<AutoBackupState | null>(null);
  const latestEventAt = events.length ? events[events.length - 1]!.at : null;
  const firstEventAt = events.length ? events[0]!.at : null;

  useEffect(() => {
    let live = true;
    void Promise.all([deviceGet<number>('lastBackupAt'), deviceGet<number>('reminderSnoozedUntil'), autoBackupState()]).then(([last, snoozed, autoBackup]) => {
      const remind = shouldRemind({ now: Date.now(), lastBackupAt: last ?? null, snoozedUntil: snoozed ?? 0, latestEventAt, firstEventAt, autoBackup });
      if (live) setShow(remind ? autoBackup : null);
    });
    return () => {
      live = false;
    };
  }, [latestEventAt, firstEventAt]);

  if (!show || !store || !active) return null;
  const snooze = () => void deviceSet('reminderSnoozedUntil', Date.now() + SNOOZE_DAYS * DAY).then(() => setShow(null));

  return (
    <Card className="span-12 backup-reminder">
      {show === 'needs-permission' ? (
        <>
          <h2>Auto-backup is paused</h2>
          <p className="soft">The browser needs your permission to keep saving into your backup folder.</p>
          <div className="row-wrap">
            <Button variant="primary" onClick={() => void resumeAutoBackup().then((s) => s === 'on' && setShow(null))}>
              Resume auto-backup
            </Button>
            <Button variant="ghost" onClick={snooze}>
              Not now
            </Button>
          </div>
        </>
      ) : show === 'failing' ? (
        <>
          <h2>Auto-backup could not save</h2>
          <p className="soft">Your backup folder may have been moved or deleted. Choose a folder again, or back up now to a file.</p>
          <div className="row-wrap">
            <Button variant="primary" onClick={() => void chooseFolder(window).then((r) => r === 'ok' && setShow(null))}>
              Choose a folder again
            </Button>
            <Button variant="secondary" onClick={() => void downloadBackup(store, undefined).then(() => setShow(null))}>
              Back up now
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2>Back up your progress</h2>
          <p className="soft">Your progress lives only in this browser. A backup file keeps it safe and moves it to another device.</p>
          <div className="row-wrap">
            <Button variant="primary" onClick={() => void downloadBackup(store, undefined).then(() => setShow(null))}>
              Back up now
            </Button>
            <Button variant="ghost" onClick={snooze}>
              Not now
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
