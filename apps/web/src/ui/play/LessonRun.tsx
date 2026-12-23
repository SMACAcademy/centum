'use client';

import type { ChapterPack, LessonBlock, Response } from '@centum/content-schema';
import { mark } from '@centum/play';
import { eventsForReading } from '@centum/play';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { LazyLab } from '@/ui/lab/LazyLab';
import { Button } from '@/ui/primitives/Button';
import { ProgressBar } from '@/ui/primitives/ProgressBar';
import { FigureView } from '@/ui/rich/FigureView';
import { RichText } from '@/ui/rich/RichText';
import { StepPlayer } from '@/ui/story/StepPlayer';
import { AnswerInput, initialResponse } from './AnswerInput';
import { spreadOptions } from './checkOptions';
import { Feedback } from './Feedback';
import { QuestionView } from './QuestionView';
import './LessonRun.css';

export function CheckBlock({ block }: { block: Extract<LessonBlock, { type: 'check' }> }) {
  const question = useMemo(() => (block.question.kind === 'mcq' ? spreadOptions(block.question) : block.question), [block.question]);
  const [draft, setDraft] = useState<Response | null>(() => initialResponse(question));
  const [result, setResult] = useState<ReturnType<typeof mark> | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // The Check button goes away, so focus moves to the verdict instead of dropping to the page (backlog 1B).
  useEffect(() => {
    if (result) box.current?.querySelector<HTMLElement>('[data-focus="verdict"]')?.focus();
  }, [result]);
  return (
    <div ref={box} className="card check-block">
      <p className="label">Quick check</p>
      <QuestionView question={question} />
      <AnswerInput question={question} value={draft} onChange={setDraft} disabled={Boolean(result)} revealed marked={Boolean(result)} />
      {result ? (
        <Feedback question={question} result={result} />
      ) : (
        <Button variant="secondary" disabled={!draft} onClick={() => draft && setResult(mark(question, draft))}>
          Check
        </Button>
      )}
    </div>
  );
}

export function LessonBlockView({ block, pack, storyStep }: { block: LessonBlock; pack: ChapterPack; storyStep?: number }) {
  switch (block.type) {
    case 'text':
      return <RichText as="div" className="lesson-text" text={block.md} />;
    case 'example':
      return (
        <div className="card lesson-example">
          <p className="label">Worked example: {block.title}</p>
          {block.figure && <FigureView figure={block.figure} />}
          <RichText as="div" text={block.md} />
        </div>
      );
    case 'steps':
      return (
        <div className="lesson-steps">
          <h3>{block.title}</h3>
          <ol>
            {block.steps.map((s, i) => (
              <li key={i}>
                <strong>{s.title}.</strong> <RichText text={s.md} />
              </li>
            ))}
          </ol>
        </div>
      );
    case 'table':
      return (
        <div className="table-wrap">
          <table>
            {block.caption && <caption>{block.caption}</caption>}
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <RichText text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'figure':
      return <FigureView figure={block.figure} />;
    case 'lab': {
      const spec = pack.labs.find((l) => l.id === block.labId);
      return spec ? <LazyLab key={block.labId} spec={spec} initialTab="play" initialMode={block.mode} /> : <p className="soft">This lab is not ready yet.</p>;
    }
    case 'storyboard':
      return <StepPlayer key={block.id} board={block} initialStep={storyStep} />;
    case 'check':
      return <CheckBlock block={block} />;
    case 'why':
      return (
        <div className="lesson-why">
          <p className="label">Why it works</p>
          <RichText as="div" text={block.md} />
        </div>
      );
    case 'exam':
      return (
        <div className="lesson-exam">
          <p className="label">In the exam</p>
          <RichText as="div" text={block.md} />
        </div>
      );
  }
}

/**
 * A lesson level: each concept's blocks, one at a time (master prompt §7.2). Reading never changes mastery; finishing
 * passes the level so the cards unlock.
 */
export function LessonRun({ pack, levelId }: { pack: ChapterPack; levelId: string }) {
  const { active, progress, write } = useStore();
  // The run belongs to the profile it started with (review I3).
  const [owner, setOwner] = useState(() => active?.id ?? null);
  useEffect(() => {
    if (owner === null && active) setOwner(active.id);
  }, [owner, active]);
  const mine = active !== null && active.id === owner;
  const steps = pack.lessons.flatMap((l) => l.blocks.map((block) => ({ concept: pack.concepts.find((c) => c.id === l.conceptId)?.title ?? '', block })));
  // The bar has one segment per concept, so a long lesson still reads at a glance on a phone.
  const groups = pack.lessons.map((l) => l.blocks.length).filter((n) => n > 0);
  const title = pack.ladder.find((l) => l.id === levelId)?.title ?? 'Lesson';
  // `?step=N` (1-based) opens the first storyboard at step N, clamped by the player (a deep link to a derivation step).
  const stepParam = useSearchParams().get('step');
  const firstBoard = steps.findIndex((s) => s.block.type === 'storyboard');
  const deepLink = stepParam !== null && firstBoard >= 0;
  const [at, setAt] = useState(() => (deepLink ? firstBoard : 0));
  const [done, setDone] = useState(false);
  // One write at a time: a double click must not award the level twice (review).
  const saving = useRef(false);
  const step = steps[at];
  // Keyboard and screen-reader users keep their place (WCAG 2.4.3, backlog 1B): Next and Back move focus to the new
  // step's heading, and finishing moves it to the result.
  const stepHead = useRef<HTMLHeadingElement>(null);
  const doneHead = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) stepHead.current?.focus();
  }, [at]);
  useEffect(() => {
    if (done) doneHead.current?.focus();
  }, [done]);
  const go = (to: number) => {
    moved.current = true;
    setAt(to);
  };

  if (done) {
    const i = pack.ladder.findIndex((l) => l.id === levelId);
    const next = pack.ladder[i + 1];
    return (
      <section className="level-result">
        <h2 ref={doneHead} tabIndex={-1} data-focus="result">
          Lesson complete
        </h2>
        <p>{next ? 'Next in this chapter:' : 'That was the last level in this chapter.'}</p>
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
  if (!step) return null;
  return (
    <div className="page-stack play lesson-page">
      <div className="row-wrap">
        <Link href={`/learn/chapter/?id=${pack.chapter.id}`} className="soft small">
          ← {pack.chapter.title}
        </Link>
      </div>
      <section className="lesson-run" aria-label="Lesson">
        <header className="lesson-head">
          <h1>{title}</h1>
          <h2 ref={stepHead} className="lesson-subtitle" tabIndex={-1} data-focus="step">
            <span className="sr-only">
              Step {at + 1} of {steps.length}
              {step.concept ? ': ' : ''}
            </span>
            {step.concept}
          </h2>
        </header>
        <div className="run-head">
          <ProgressBar value={at + 1} max={steps.length} groups={groups} label="Progress through the lesson" valueText={`Step ${at + 1} of ${steps.length}`} />
          <span className="soft small" aria-hidden="true">
            {at + 1} / {steps.length}
          </span>
        </div>
        <LessonBlockView key={at} block={step.block} pack={pack} storyStep={deepLink && at === firstBoard ? Number(stepParam) - 1 : undefined} />
        <div className="row-wrap">
          {at > 0 && (
            <Button variant="ghost" onClick={() => go(at - 1)}>
              Back
            </Button>
          )}
          {at + 1 < steps.length ? (
            <Button variant="primary" onClick={() => go(at + 1)}>
              Next
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={async () => {
                if (saving.current || !mine || !active) return;
                saving.current = true;
                const ok = await write(eventsForReading(levelId, pack.chapter.id, active.id, Date.now(), Boolean(progress?.levels[levelId]?.passed)));
                if (ok) setDone(true);
                else saving.current = false;
              }}
            >
              Finish lesson
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
