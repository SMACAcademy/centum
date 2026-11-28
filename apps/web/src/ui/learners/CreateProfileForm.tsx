'use client';

import { AVATAR_COUNT, NICKNAME_MAX_LENGTH, type ClassLevel, type Learner, type TargetProfile } from '@centum/progress-store';
import { useId, useState, type FormEvent } from 'react';
import { useStore } from '@/state/StoreProvider';
import { Button } from '@/ui/primitives/Button';

const TARGETS: { value: TargetProfile; label: string }[] = [
  { value: 'board', label: 'CBSE board exam' },
  { value: 'board-jee', label: 'Board + JEE (Main and Advanced)' },
  { value: 'board-neet', label: 'Board + NEET' },
  { value: 'board-all', label: 'Board + all entrance exams' },
];

const GOALS: Learner['dailyGoalXp'][] = [20, 50, 100, 200];

/** Creates a local profile and makes it the active one. No sign-up: nothing leaves this device. */
export function CreateProfileForm({ onCreated }: { onCreated: (learner: Learner) => void }) {
  const { store, learners } = useStore();
  const ids = { nickname: useId(), error: useId(), classLevel: useId(), target: useId(), goal: useId() };
  const [nickname, setNickname] = useState('');
  const [classLevel, setClassLevel] = useState<ClassLevel>('XII');
  const [target, setTarget] = useState<TargetProfile>('board-jee');
  const [goal, setGoal] = useState<Learner['dailyGoalXp']>(50);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const name = nickname.trim();
    if (name.length === 0) return setError('Enter a nickname (any name you like).');
    if (name.length > NICKNAME_MAX_LENGTH) return setError(`Keep the nickname to ${NICKNAME_MAX_LENGTH} characters or fewer.`);
    if (!store) return;
    setBusy(true);
    try {
      const learner = await store.createLearner({
        nickname: name,
        classLevel,
        subject: 'physics',
        target,
        dailyGoalXp: goal,
        avatar: learners.length % AVATAR_COUNT,
      });
      await store.setSettings({ activeLearnerId: learner.id });
      onCreated(learner);
    } catch {
      setError('Your profile could not be created just now. Try again, or reload the page.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={ids.nickname}>Nickname</label>
        <input
          id={ids.nickname}
          name="nickname"
          autoComplete="nickname"
          value={nickname}
          // Room past the limit, so an over-long paste shows the message above instead of being cut silently.
          maxLength={NICKNAME_MAX_LENGTH * 2}
          aria-invalid={error !== null}
          aria-describedby={error ? ids.error : undefined}
          onChange={(e) => {
            setNickname(e.target.value);
            setError(null);
          }}
        />
        {error && (
          <p id={ids.error} className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor={ids.classLevel}>Class</label>
        <select id={ids.classLevel} value={classLevel} onChange={(e) => setClassLevel(e.target.value as ClassLevel)}>
          <option value="XII">Class 12</option>
          <option value="XI">Class 11</option>
        </select>
      </div>
      <fieldset className="field">
        <legend>Subject</legend>
        <p className="soft">Physics is ready first. Maths, Chemistry and Biology are coming.</p>
      </fieldset>
      <div className="field">
        <label htmlFor={ids.target}>Aiming for</label>
        <select id={ids.target} value={target} onChange={(e) => setTarget(e.target.value as TargetProfile)}>
          {TARGETS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={ids.goal}>Daily goal</label>
        <select id={ids.goal} value={goal} onChange={(e) => setGoal(Number(e.target.value) as Learner['dailyGoalXp'])}>
          {GOALS.map((g) => (
            <option key={g} value={g}>
              {g} XP a day
            </option>
          ))}
        </select>
      </div>
      <p className="soft small">Your progress stays in this browser on this device. Use Settings → Back up to move it to another device.</p>
      <Button variant="primary" type="submit" disabled={busy || !store}>
        Start learning
      </Button>
    </form>
  );
}
