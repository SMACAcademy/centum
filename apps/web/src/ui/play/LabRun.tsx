'use client';

import type { ChapterPack } from '@centum/content-schema';
import { eventsForReading } from '@centum/play';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import type { ActivitySummary } from '@/ui/lab/LabView';
import { LazyLab } from '@/ui/lab/LazyLab';
import { Button } from '@/ui/primitives/Button';

/** Passed: every Observe checkpoint, one prediction and one challenge (each only when the lab has some). */
export function labPassed(s: ActivitySummary | null): boolean {
  if (!s) return false;
  return s.observed >= s.observeTotal && (s.predictTotal === 0 || s.predicted >= 1) && (s.challengeTotal === 0 || s.solved >= 1);
}

/**
 * A discover level: the chapter's lab (plan 1C Task 6). Activity progress lives in this component only, so leaving or
 * reloading starts the lab again and nothing is saved part-way. Finishing writes the level result once, guarded
 * against a double click and against a profile switch (review I3), as the lesson and cards levels do.
 */
export function LabRun({ pack, levelId }: { pack: ChapterPack; levelId: string }) {
  const { active, progress, write } = useStore();
  const [owner, setOwner] = useState(() => active?.id ?? null);
  useEffect(() => {
    if (owner === null && active) setOwner(active.id);
  }, [owner, active]);
  const mine = active !== null && active.id === owner;
  const level = pack.ladder.find((l) => l.id === levelId);
  const spec = pack.labs.find((l) => l.id === level?.labId);
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [done, setDone] = useState(false);
  // One write at a time: a double click must not award the level twice.
  const saving = useRef(false);
  const onActivity = useCallback((s: ActivitySummary) => setSummary(s), []);
  const passed = labPassed(summary);

  const finish = async () => {
    if (saving.current || !mine || !active || !passed) return;
    saving.current = true;
    const ok = await write(eventsForReading(levelId, pack.chapter.id, active.id, Date.now(), Boolean(progress?.levels[levelId]?.passed)));
    if (ok) setDone(true);
    else saving.current = false;
  };

  const back = (
    <Link href={`/learn/chapter/?id=${pack.chapter.id}`} className="soft small">
      ← {pack.chapter.title}
    </Link>
  );

  if (!level || !spec) {
    return (
      <div className="page-stack">
        {back}
        <h1>{level?.title ?? 'Lab'}</h1>
        <p>This lab is not ready yet.</p>
      </div>
    );
  }
  if (done) {
    const next = pack.ladder[pack.ladder.findIndex((l) => l.id === levelId) + 1];
    return (
      <section className="level-result">
        <h2>Lab complete</h2>
        <p>The next level is open.</p>
        <div className="row-wrap">
          {next && (
            <Link className="btn btn-primary" href={`/play/?level=${next.id}`}>
              {next.title}
            </Link>
          )}
          <Link className="btn btn-ghost" href={`/learn/chapter/?id=${pack.chapter.id}`}>
            Back to chapter
          </Link>
        </div>
      </section>
    );
  }

  const s = summary;
  return (
    <div className="page-stack lab-run">
      <div className="row-wrap">{back}</div>
      <h1>{level.title}</h1>
      <LazyLab spec={spec} initialTab="watch" onActivity={onActivity} />
      <section className="card lab-finish" aria-label="To pass this level">
        <h2>To pass this level</h2>
        <ul className="plain-list">
          <li>
            Observe: {s?.observed ?? 0} of {spec.activities.observe.length} done{s && s.observed >= s.observeTotal ? ' (complete)' : ''}
          </li>
          {spec.activities.predict.length > 0 && (
            <li>
              Predict: {s?.predicted ?? 0} of {spec.activities.predict.length} made{s && s.predicted >= 1 ? ' (enough)' : ', make at least one'}
            </li>
          )}
          {spec.activities.challenges.length > 0 && (
            <li>
              Challenge: {s?.solved ?? 0} of {spec.activities.challenges.length} solved{s && s.solved >= 1 ? ' (enough)' : ', solve at least one'}
            </li>
          )}
        </ul>
        <Button variant="primary" disabled={!passed || !mine} onClick={() => void finish()}>
          Finish lab
        </Button>
        {!passed && <p className="soft small">Finish lab opens when the list above is done. Nothing is saved before then.</p>}
      </section>
    </div>
  );
}
