import type { NewEvent, StoredEvent } from '@centum/progress-store';

/** The activity ids a learner has completed in a lab: observe steps, predictions made and challenges solved. */
export interface ActivityRecord {
  observed: string[];
  predicted: string[];
  solved: string[];
}

const KINDS = ['observed', 'predicted', 'solved'] as const;

/** The `preference_set` key a discover level's lab progress is saved under (as `sheetSeen` is for the quick sheet). */
export const labProgressKey = (levelId: string) => `lab:${levelId}`;

const ids = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

/** Everything ever saved for this level. Progress only latches, so the saved records are joined, never replaced. */
export function savedLabProgress(events: readonly StoredEvent[], levelId: string): ActivityRecord {
  const key = labProgressKey(levelId);
  const sets = { observed: new Set<string>(), predicted: new Set<string>(), solved: new Set<string>() };
  for (const e of events) {
    if (e.type !== 'preference_set') continue;
    const saved = (e.payload as Record<string, unknown>)[key];
    if (!saved || typeof saved !== 'object') continue;
    for (const kind of KINDS) for (const id of ids((saved as Record<string, unknown>)[kind])) sets[kind].add(id);
  }
  return { observed: [...sets.observed], predicted: [...sets.predicted], solved: [...sets.solved] };
}

/** The two records joined; `null` when `b` adds nothing to `a`. */
export function joinRecords(a: ActivityRecord, b: ActivityRecord): ActivityRecord | null {
  let grew = false;
  const out = { ...a };
  for (const kind of KINDS) {
    const extra = b[kind].filter((id) => !a[kind].includes(id));
    if (extra.length > 0) {
      grew = true;
      out[kind] = [...a[kind], ...extra];
    }
  }
  return grew ? out : null;
}

export function labProgressEvent(learnerId: string, levelId: string, record: ActivityRecord, at: number): NewEvent {
  return { type: 'preference_set', learnerId, at, payload: { [labProgressKey(levelId)]: record } };
}
