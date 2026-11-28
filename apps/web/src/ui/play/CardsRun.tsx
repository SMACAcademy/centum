'use client';

import type { ChapterPack } from '@centum/content-schema';
import { cardXpDue, dueCards, nextReview } from '@centum/learning';
import { advanceCards, eventsForCardReview, eventsForReading, startCardsRun } from '@centum/play';
import type { CardGrade } from '@centum/progress-store';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';
import { RichText } from '@/ui/rich/RichText';

const GRADES: [CardGrade, string][] = [
  ['again', 'Again'],
  ['hard', 'Hard'],
  ['good', 'Good'],
  ['easy', 'Easy'],
];

/**
 * The cards level: new and due cards, front then back, graded Again / Hard / Good / Easy (master prompt §7.5). Each
 * grade is saved at once; finishing passes the level.
 */
export function CardsRun({ pack, levelId }: { pack: ChapterPack; levelId: string }) {
  const { active, events, progress, write } = useStore();
  // The run belongs to the profile it started with (review I3).
  const [owner, setOwner] = useState(() => active?.id ?? null);
  useEffect(() => {
    if (owner === null && active) setOwner(active.id);
  }, [owner, active]);
  const mine = active !== null && active.id === owner;
  const [run, setRun] = useState(() => {
    const ids = dueCards(progress?.cards ?? {}, pack.cards.map((c) => c.id), Date.now());
    return startCardsRun(ids.length > 0 ? ids : pack.cards.map((c) => c.id));
  });
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);
  // One grade at a time: a double click must not grade twice or award the level twice (review).
  const saving = useRef(false);
  // Cards paid for in this run, in case the next grade comes before the store's events have reloaded.
  const paid = useRef(new Set<string>());
  const card = pack.cards.find((c) => c.id === run.queue[0]);
  // Keyboard and screen-reader users keep their place (WCAG 2.4.3, backlog 1B): Show answer moves focus to the answer,
  // a grade to the next card, and the last grade to the result.
  const front = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const doneHead = useRef<HTMLHeadingElement>(null);
  const graded = useRef(false);
  useEffect(() => {
    if (flipped) back.current?.focus();
    else if (graded.current) front.current?.focus();
  }, [flipped, run]);
  useEffect(() => {
    if (finished) doneHead.current?.focus();
  }, [finished]);

  const grade = async (g: CardGrade) => {
    if (saving.current || !mine || !active || !card) return;
    saving.current = true;
    try {
      await gradeOnce(g, active.id, card.id);
    } finally {
      saving.current = false;
    }
  };

  const gradeOnce = async (g: CardGrade, learnerId: string, cardId: string) => {
    const now = Date.now();
    const state = nextReview(progress?.cards[cardId], g, now);
    const xp = !paid.current.has(cardId) && cardXpDue(events, cardId, now);
    if (!(await write(eventsForCardReview(cardId, pack.chapter.id, g, state, learnerId, now, { xp })))) return;
    paid.current.add(cardId);
    const next = advanceCards(run, g);
    graded.current = true;
    setRun(next);
    setFlipped(false);
    if (next.done && (await write(eventsForReading(levelId, pack.chapter.id, learnerId, Date.now(), Boolean(progress?.levels[levelId]?.passed))))) setFinished(true);
  };

  if (finished || !card) {
    const i = pack.ladder.findIndex((l) => l.id === levelId);
    const next = pack.ladder[i + 1];
    return (
      <section className="level-result">
        <h2 ref={doneHead} tabIndex={-1} data-focus="result">
          Cards done
        </h2>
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

  return (
    <section className="cards-run" aria-label="Cards">
      <p className="soft small">{run.queue.length} to go</p>
      <div ref={front} className="card flashcard" tabIndex={-1} data-focus="card">
        <RichText as="div" className="flashcard-front" text={card.front} />
        {flipped && (
          <div ref={back} className="flashcard-back" tabIndex={-1} data-focus="card-back">
            <RichText as="div" text={card.back} />
            <p className="soft">
              <strong>Example:</strong> <RichText text={card.example} />
            </p>
            <p className="soft">
              <strong>Usual mistake:</strong> <RichText text={card.usualMistake} />
            </p>
          </div>
        )}
      </div>
      {flipped ? (
        <div className="row-wrap" role="group" aria-label="How well did you remember?">
          {GRADES.map(([g, label]) => (
            <Button key={g} variant={g === 'good' ? 'primary' : 'secondary'} onClick={() => void grade(g)}>
              {label}
            </Button>
          ))}
        </div>
      ) : (
        <Button variant="primary" onClick={() => setFlipped(true)}>
          Show answer
        </Button>
      )}
    </section>
  );
}
