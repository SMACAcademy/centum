import type { DeviceSettings } from './types';

/** IndexedDB database name in the browser. Tests pass their own. */
export const DEFAULT_DB_NAME = 'centum';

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
