'use client';

import { dayKey, levelsPassedPercent, practiseNow, recommendNext, rankFor } from '@centum/learning';
import { SUBJECTS } from '@centum/progress-store';
import Link from 'next/link';
import { useChapters, useLoadedChapters } from '@/content/chapters';
import { useStore } from '@/state/StoreProvider';
import { SavedTestCard } from '@/ui/exam/SavedTestCard';
import { labHref, simulationOfTheDay, simulationsOf } from '@/ui/lab/catalog';
import { LabArt, labColours } from '@/ui/lab/LabArt';
import { BackupReminder } from './BackupReminder';
import { fullMarksPercent } from './fullMarksPercent';
import './home.css';
import { Card } from '@/ui/primitives/Card';
import { Chip } from '@/ui/primitives/Chip';
import { Ring } from '@/ui/primitives/Ring';

const TARGET_CHIPS = {
  board: ['Board'],
  'board-jee': ['Board', 'JEE Main', 'JEE Adv'],
  'board-neet': ['Board', 'NEET'],
  'board-all': ['Board', 'JEE', 'NEET', 'Other entrance'],
} as const;

const STATUS_NOTE = { open: 'Building now', next: 'Coming after Physics', later: 'Coming later' } as const;

/** Home: what to do next and why, practice in one tap, today's goal, and the subjects (mockup frame 1). Nothing links to unbuilt pages. */
export function HomePage() {
  const { active, progress, events } = useStore();
  const { chapters, ready } = useChapters();
  const loaded = useLoadedChapters(chapters);
  if (!active || !progress) return null;

  const classLabel = active.classLevel === 'XII' ? 'Class 12' : 'Class 11';
  const mine = chapters.filter((c) => c.classLevel === active.classLevel && loaded[c.id]);
  const ladders = mine.map((c) => ({ id: c.id, title: c.title, ladder: loaded[c.id]!.pack.ladder }));
  const next = recommendNext({ progress, chapters: ladders, now: Date.now() });
  // One tap to practice (Phase A Ruling 3): the recommended chapter's mixed level.
  const practise = practiseNow({ progress, chapters: ladders }, next);
  // The Full-Marks ring (Ruling 7): the mean share of each chapter's Full-Marks checklist ticked.
  const fullMarks = fullMarksPercent(
    mine.map((c) => loaded[c.id]!.pack),
    progress,
    events,
  );
  // The open subject's ring: levels passed over the levels of the learner's registered chapters (backlog 1B).
  const subjectPercent = levelsPassedPercent(
    mine.map((c) => loaded[c.id]!.pack),
    progress.levels,
  );
  // A simulation to try today (root-cause panel S3): a static card, so Home never loads lab code.
  const toTry = simulationOfTheDay(
    simulationsOf(mine.map((c) => loaded[c.id]!.pack)),
    dayKey(Date.now()),
    active.id,
  );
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
        <Ring value={fullMarks} size={120} stroke={12} hue="phy" label="Physics Full-Marks progress">
          <span className="c-ring-big">{fullMarks}</span>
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
        <Link className="btn btn-secondary home-progress-link" href="/progress/">
          Your progress
        </Link>
      </Card>

      <SavedTestCard />

      {toTry && (
        <section className="card span-12 sim-today" style={labColours(toTry.sim.spec)} aria-label="Try a simulation">
          <div className="sim-today-art">
            <LabArt spec={toTry.sim.spec} size={84} />
          </div>
          <div className="sim-today-text">
            <p className="label">Try a simulation · Chapter {toTry.sim.chapterNumber}</p>
            <h2>{toTry.mode.label}</h2>
            <p className="soft small">{toTry.sim.spec.title}</p>
            <p>
              <strong>Look for:</strong> <span>{toTry.mode.description}</span>
            </p>
          </div>
          <Link className="btn btn-primary" href={labHref(toTry.sim.chapterId, toTry.sim.spec.id, toTry.mode.id)}>
            Open the simulation
          </Link>
        </section>
      )}

      {practise && (
        <Card className="span-12 practise-now">
          <div>
            <p className="label">Practice</p>
            <h2>{practise.title ?? 'Mixed practice'}</h2>
            <p className="soft">Mixed questions from the whole chapter. Every level is open, so practise any time.</p>
          </div>
          <Link className="btn btn-primary" href={practise.href}>
            Practise now
          </Link>
        </Card>
      )}

      <BackupReminder />

      <Card className="span-12">
        <p className="label">Subjects</p>
        <ul className="subject-grid">
          {SUBJECTS.map((s) => (
            <li key={s.id} className={`subject-card subject-${s.hue}`}>
              <Ring value={s.status === 'open' && s.id === active.subject ? subjectPercent : 0} size={48} stroke={6} hue={s.hue} label={`${s.name} progress`} />
              <div>
                <h2>{s.name}</h2>
                <p className="soft small">{STATUS_NOTE[s.status]}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
