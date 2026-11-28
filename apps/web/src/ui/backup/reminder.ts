import { REMIND_AFTER_DAYS } from './config';

const DAY = 24 * 3600 * 1000;

export type AutoBackupState = 'off' | 'on' | 'needs-permission';

export interface ReminderInput {
  now: number;
  /** When a backup (by hand or automatic) was last made on this device; null when never. */
  lastBackupAt: number | null;
  /** "Not now" hides the reminder until then. */
  snoozedUntil: number;
  /** The newest and oldest progress on this device (any profile); null when there is none. */
  latestEventAt: number | null;
  firstEventAt: number | null;
  autoBackup: AutoBackupState;
}

/**
 * The gentle weekly "Back up now" (master prompt §8.3): shown only when there is progress newer than the last backup
 * and that backup (or, with none, the first progress) is at least a week old. Working auto-backup never needs it;
 * paused auto-backup does, because nothing is being saved.
 */
export function shouldRemind({ now, lastBackupAt, snoozedUntil, latestEventAt, firstEventAt, autoBackup }: ReminderInput): boolean {
  if (autoBackup === 'on' || now < snoozedUntil || latestEventAt === null) return false;
  if (lastBackupAt !== null && latestEventAt <= lastBackupAt) return false;
  const since = lastBackupAt ?? firstEventAt;
  return since !== null && now - since >= REMIND_AFTER_DAYS * DAY;
}
