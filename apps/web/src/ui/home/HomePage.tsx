'use client';

import { useActiveLearner } from '@/state/StoreProvider';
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
  { id: 'phy', name: 'Physics', note: 'First chapter arrives next' },
  { id: 'math', name: 'Maths', note: 'Coming after Physics' },
  { id: 'chem', name: 'Chemistry', note: 'Coming after Physics' },
  { id: 'bio', name: 'Biology', note: 'Coming later' },
] as const;

/** Home in Phase 1A: an honest picture of what is here now and what arrives next. Nothing links to unbuilt pages. */
export function HomePage() {
  const learner = useActiveLearner();
  if (!learner) return null;
  const classLabel = learner.classLevel === 'XII' ? 'Class 12' : 'Class 11';

  return (
    <div className="home-grid">
      <Card className="continue span-8">
        <div className="continue-text">
          <p className="label">Start here</p>
          <h1>Hello, {learner.nickname}</h1>
          <div className="row-wrap">
            {TARGET_CHIPS[learner.target].map((c) => (
              <Chip key={c} kind={c === 'Board' ? 'board' : c === 'NEET' ? 'neet' : 'jee-main'}>
                {c}
              </Chip>
            ))}
          </div>
          {learner.classLevel === 'XII' ? (
            <p className="soft">
              {classLabel} Physics is being built now. The first chapter, <strong>Current Electricity</strong>, arrives in the next update with
              its lab, lessons, cards and endless practice.
            </p>
          ) : (
            <p className="soft">
              {classLabel} Physics comes right after Class 12 Physics, which is being built first because its board exam is in February.
              You can switch your class in Me at any time.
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
          <Ring value={0} size={88} stroke={10} label="Today's XP towards your goal">
            <span className="c-ring-mid">0/{learner.dailyGoalXp}</span>
          </Ring>
          <p className="soft">Your daily goal is {learner.dailyGoalXp} XP. XP starts counting when the first chapter arrives.</p>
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
