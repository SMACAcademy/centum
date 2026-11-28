/** Tunable numbers of backup reminders and auto-backup (plan 1D Task 7, master prompt §8.3). */

/** The Home reminder appears when the last backup (or, with none, the first progress) is at least this old. */
export const REMIND_AFTER_DAYS = 7;
/** "Not now" hides the reminder for this long. */
export const SNOOZE_DAYS = 7;
/** The device-only database: backup folder, backup times, reminder snooze. Never part of a backup file. */
export const DEVICE_DB_NAME = 'centum-device';
