'use client';

import { requestPersistence } from '@centum/progress-store';
import { useEffect, useRef } from 'react';
import { useStore } from '@/state/StoreProvider';
import { writeAutoBackup } from './autoBackup';
import { deviceGet, deviceSet } from './deviceDb';

/**
 * Keeps progress safe without being asked (master prompt §8.3, plan 1D Task 7). It renders nothing:
 * - after the first finished level on this device, it asks the browser once to keep the data (`storage.persist()`);
 * - after each finished level, and when the page is hidden with new progress, it writes the auto-backup file, if
 *   auto-backup is on. A failed write never reaches the session; Settings and Home show when auto-backup is paused.
 */
export function BackupKeeper() {
  const { store, events } = useStore();
  const finished = events.filter((e) => e.type === 'level_result').length;
  const seen = useRef<number | null>(null);

  useEffect(() => {
    if (!store) return;
    const before = seen.current;
    seen.current = finished;
    if (finished === 0) return;
    void deviceGet<boolean>('persistAsked').then(async (asked) => {
      if (asked) return;
      await deviceSet('persistAsked', true);
      await requestPersistence();
    });
    // A level finished while this page was open (not the count seen on first load).
    if (before !== null && finished > before) void writeAutoBackup(store, Date.now());
  }, [store, finished]);

  useEffect(() => {
    if (!store) return;
    const onHide = () => {
      if (document.visibilityState === 'hidden') void writeAutoBackup(store, Date.now());
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [store]);

  return null;
}
