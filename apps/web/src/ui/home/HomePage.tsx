'use client';

import { recommendNext, rankFor } from '@centum/learning';
import Link from 'next/link';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { Card } from '@/ui/primitives/Card';
import { Chip } from '@/ui/primitives/Chip';
import { Ring } from '@/ui/primitives/Ring';

const TARGET_CHIPS = {
  board: ['Board'],
  'board-jee': ['Board', 'JEE Main', 'JEE Adv'],
  'board-neet': ['Board', 'NEET'],
  'board-all': ['Board', 'JEE', 'NEET', 'Other entrance'],
} as const;

const SUBJECTS = [
  { id: 'phy', name: 'Physics', note: 'Building now' },
  { id: 'math', name: 'Maths', note: 'Coming after Physics' },
  { id: 'chem', name: 'Chemistry', note: 'Coming after Physics' },
  { id: 'bio', name: 'Biology', note: 'Coming later' },
] as const;

/** Home: what to do next and why, today's goal, and the subjects (mockup frame 1). Nothing links to unbuilt pages. */
export function HomePage() {
  const { active, progress, settings } = useStore();
  const { chapters, ready } = useChapters();
  const loaded = useLoadedChapters(chapters);
  if (!active || !progress) return null;

  const classLabel = active.classLevel === 'XII' ? 'Class 12' : 'Class 11';
  const mine = chapters.filter((c) => c.classLevel === active.classLevel && loaded[c.id]);
  const next = recommendNext({
    progress,
    chapters: mine.map((c) => ({ id: c.id, title: c.title, ladder: loaded[c.id]!.pack.ladder })),
    unlockAll: settings.unlockAll,
    now: Date.now(),
  });
  const goal = active.dailyGoalXp;
  const today = progress.xpToday;

  return (
    <div className="home-grid">
      <Card className="continue span-8">
        <div className="continue-text">
          <p className="label">{next.kind === 'none' ? 'Start here' : 'Continue'}</p>
          <h1>Hello, {active.nickname}</h1>
          <div className="row-wrap">
            {TARGET_CHIPS[active.target].map((c) => (
              <Chip key={c} kind={c === 'Board' ? 'board' : c === 'NEET' ? 'neet' : 'jee-main'}>
                {c}
              </Chip>
            ))}
          </div>
          {ready && next.kind !== 'none' ? (
            <>
              <h2 className="continue-next">{next.label}</h2>
              <p className="soft">
                <strong>Why this?</strong> {next.why}
              </p>
              <Link className="btn btn-primary" href={next.href}>
                {next.kind === 'done' ? 'Go to Learn' : 'Go'}
              </Link>
            </>
          ) : active.classLevel === 'XII' ? (
            <p className="soft">
              {classLabel} Physics is being built now. The first chapter, <strong>Current Electricity</strong>, arrives in the next update with its lab,
              lessons, cards and endless practice.
            </p>
          ) : (
            <p className="soft">
              {classLabel} Physics comes right after Class 12 Physics, which is being built first because its board exam is in February. You can switch your
              class in Me at any time.
            </p>
          )}
        </div>
        <Ring value={0} size={120} stroke={12} hue="phy" label="Physics Full-Marks progress">
          <span className="c-ring-big">0</span>
          <span className="c-ring-small">of 100</span>
        </Ring>
      </Card>

      <Card className="span-4">
        <p className="label">Daily goal</p>
        <div className="row">
          <Ring value={(today / goal) * 100} size={88} stroke={10} hue={today >= goal ? 'good' : 'primary'} label="Today's XP towards your goal">
            <span className="c-ring-mid">
              {today}/{goal}
            </span>
          </Ring>
          <p className="soft">
            {today >= goal ? 'Goal reached for today.' : `${goal - today} XP to go today.`} Rank: {rankFor(progress.xpTotal)}.
          </p>
        </div>
      </Card>

      <Card className="span-12">
        <p className="label">Subjects</p>
        <ul className="subject-grid">
          {SUBJECTS.map((s) => (
            <li key={s.id} className={`subject-card subject-${s.id}`}>
              <Ring value={0} size={48} stroke={6} hue={s.id} label={`${s.name} progress`} />
              <div>
                <h2>{s.name}</h2>
                <p className="soft small">{s.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
