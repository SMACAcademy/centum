import { backupFileName, exportBackup, type Store } from '@centum/progress-store';
import { recordBackup } from './autoBackup';

/** How long the download link's object URL lives; the browser has started the download well before. */
const REVOKE_AFTER_MS = 10_000;

/**
 * Downloads a backup file of one profile, or every profile when `learnerId` is undefined, and records the time for
 * the weekly reminder (plan 1D Task 7). Moved here from BackupPanel so Home's reminder downloads the same way.
 */
export async function downloadBackup(store: Store, learnerId: string | undefined): Promise<void> {
  const file = await exportBackup(store, learnerId);
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = backupFileName(file);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
  // The reminder's time covers the whole device, so only a file holding every profile counts (final review,
  // Important 4): one sibling's backup must not hide another's missing one.
  if (file.learners.length >= (await store.listLearners()).length) await recordBackup(Date.now());
}
