'use client';

import { SUBJECTS } from '@centum/progress-store';
import { useEffect, useState } from 'react';
import { allSaved, downloadFiles, offlinePacksHere, savedSubjects, subjectSummary, subjectUrls, type DownloadProgress, type OfflinePacks } from '@/ui/pwa/offlinePacks';
import { Button } from '@/ui/primitives/Button';

type Row = { id: string; name: string; chapters: number; bytes: number; urls: string[]; saved: boolean; progress: DownloadProgress | null; busy: boolean; error: string | null };

const NOT_READY = 'Offline saving is not ready yet. Reload this page once while online, then try again.';
const SOME_FAILED = 'Some files could not be saved. Try again when you are online.';
const STOPPED = 'Saving stopped. Try again when you are online.';

async function readRows(packs: OfflinePacks): Promise<Row[]> {
  const recorded = await savedSubjects();
  const rows: Row[] = [];
  for (const s of SUBJECTS) {
    const { chapters, bytes } = subjectSummary(packs, s.id);
    if (chapters === 0) continue;
    const urls = subjectUrls(packs, s.id);
    const saved = recorded.includes(s.id) && (await allSaved(urls));
    rows.push({ id: s.id, name: s.name, chapters, bytes, urls, saved, progress: null, busy: false, error: null });
  }
  return rows;
}

const megabytes = (bytes: number) => `about ${Math.max(0.1, Math.round(bytes / 100_000) / 10)} MB`;

/**
 * Settings → Offline (master prompt §8.4, plan 1D Task 6): saves every chapter of a subject through the service worker,
 * so it works with no connection. The app shell is saved on the first visit; this adds the chapters' own code.
 */
export function OfflinePanel() {
  const [rows, setRows] = useState<Row[] | null | 'unavailable'>(null);

  useEffect(() => {
    let live = true;
    void offlinePacksHere().then(async (packs) => {
      const next = packs ? await readRows(packs) : 'unavailable';
      if (live) setRows(next);
    });
    return () => {
      live = false;
    };
  }, []);

  if (rows === null) return null;
  if (rows === 'unavailable') return <p className="soft">Saving subjects for offline use is not available in this browser.</p>;

  const patch = (id: string, change: Partial<Row>) => setRows((all) => (Array.isArray(all) ? all.map((r) => (r.id === id ? { ...r, ...change } : r)) : all));

  async function save(row: Row) {
    const worker = navigator.serviceWorker?.controller;
    if (!worker) return patch(row.id, { error: NOT_READY });
    patch(row.id, { busy: true, error: null, progress: null });
    try {
      const failed = await downloadFiles(worker, row.id, row.urls, (progress) => patch(row.id, { progress }));
      const saved = failed.length === 0 && (await savedSubjects()).includes(row.id) && (await allSaved(row.urls));
      patch(row.id, { busy: false, saved, error: saved ? null : SOME_FAILED });
    } catch {
      patch(row.id, { busy: false, error: STOPPED });
    }
  }

  return (
    <div className="stack">
      <p className="soft">The app itself is saved on this device after your first visit. Save a subject to open all its chapters with no connection.</p>
      {rows.map((row) => (
        <div key={row.id} className="stack offline-row">
          <p>
            <strong>
              {row.name}: {row.chapters} {row.chapters === 1 ? 'chapter' : 'chapters'}, {megabytes(row.bytes)}
            </strong>
          </p>
          {row.busy && (
            <>
              <p role="status">{row.progress ? `Saving ${row.progress.done} of ${row.progress.total} files` : 'Saving…'}</p>
              <progress aria-label={`Saving ${row.name}`} max={row.progress?.total ?? 1} {...(row.progress ? { value: row.progress.done } : {})} />
            </>
          )}
          {!row.busy && row.saved && <p role="status">Saved on this device. {row.name} works without a connection.</p>}
          {row.error && <p role="alert">{row.error}</p>}
          {!row.busy && !row.saved && (
            <div className="row-wrap">
              <Button variant="secondary" onClick={() => void save(row)}>
                Save {row.name} for offline use
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
