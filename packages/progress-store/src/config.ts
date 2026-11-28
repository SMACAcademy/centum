import type { DeviceSettings } from './types';

/** IndexedDB database name in the browser. Tests pass their own. */
export const DEFAULT_DB_NAME = 'centum';

/** Longest nickname a profile may have: the profile form and the backup schema both use it (1A review M16). */
export const NICKNAME_MAX_LENGTH = 24;

/** Number of profile avatars; a new profile takes the next one in turn. */
export const AVATAR_COUNT = 6;

/** Key of the single settings row. */
export const DEVICE_KEY = 'device';

export const DEFAULT_SETTINGS: DeviceSettings = {
  theme: 'system',
  motion: 'system',
  sound: false,
  celebrations: true,
  // Off for real students: levels unlock by passing (master prompt §7.2).
  unlockAll: false,
  challengeTimer: true,
  activeLearnerId: null,
};
