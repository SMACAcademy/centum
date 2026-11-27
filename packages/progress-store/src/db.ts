import Dexie, { type EntityTable } from 'dexie';
import type { DeviceSettings, Learner, StoredEvent } from './types';

export interface SettingsRow {
  key: string;
  value: Partial<DeviceSettings>;
}

/** Schema v1. `&uid` is unique, which is what lets a merge skip events this device already has. */
export class CentumDb extends Dexie {
  learners!: EntityTable<Learner, 'id'>;
  events!: EntityTable<StoredEvent, 'id'>;
  settings!: EntityTable<SettingsRow, 'key'>;

  constructor(name: string) {
    super(name);
    this.version(1).stores({
      learners: 'id',
      events: '++id, &uid, learnerId, at',
      settings: 'key',
    });
  }
}
