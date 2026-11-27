// Ported from Lumen apps/web/components/activities/ChallengePanel.tsx@2f04f77. Centum: opening a challenge sets its
// `given` values and mode; "Solved" and "Not solved yet" are said in words; restyled on tokens.
'use client';

import { type Challenge, type Condition, conditionQuantities, resolveGiven } from '@centum/lab';
import { useState } from 'react';
import { Icon } from '@/ui/primitives/Icon';
import { applyWrites } from '../experiment';
import { formatQuantity } from '../format';
import { useLab } from '../lab-context';
import { useLabSnapshot } from '../useLabSession';

/** `onOpen` tells progress the learner opened a challenge: only an opened challenge can be solved (final review). */
export function ChallengePanel({ solved, onOpen }: { solved: ReadonlySet<string>; onOpen?: (id: string) => void }) {
  const { spec, session, dispatch } = useLab();
  const challenges = spec.activities.challenges;
  const [activeId, setActiveId] = useState<string | undefined>(undefined);

  const open = (c: Challenge) => {
    if (activeId === c.id) return setActiveId(undefined);
    setActiveId(c.id);
    if (solved.has(c.id)) return;
    session.pause();
    if (c.mode) dispatch({ type: 'setMode', mode: c.mode });
    applyWrites(session, resolveGiven(spec, c.given));
    onOpen?.(c.id);
  };

  return (
    <div className="lab-activity">
      <p className="soft small">Use the lab to meet each goal. Open a challenge to set it up.</p>
      {challenges.map((c) => (
        <ChallengeCard key={c.id} challenge={c} solved={solved.has(c.id)} expanded={activeId === c.id} onToggle={() => open(c)} />
      ))}
    </div>
  );
}

function ChallengeCard({ challenge, solved, expanded, onToggle }: { challenge: Challenge; solved: boolean; expanded: boolean; onToggle: () => void }) {
  const [hint, setHint] = useState(false);
  return (
    <div className={`lab-card lab-challenge${solved ? ' solved' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={expanded} className="lab-challenge-head">
        <span aria-hidden="true" className="lab-step-n">
          {solved ? <Icon name="check" size={14} /> : '?'}
        </span>
        <span>
          <strong className="block">{challenge.title}</strong>
          <span className="soft small block">{challenge.prompt}</span>
          <span className="small block">{solved ? 'Solved' : 'Not solved yet'}</span>
        </span>
      </button>
      {expanded && (
        <div className="lab-activity">
          <LiveGoal goal={challenge.goal} />
          {solved ? (
            <p role="status">
              <strong>Solved.</strong> {challenge.success}
            </p>
          ) : (
            <>
              <button type="button" className="lab-link" onClick={() => setHint(!hint)} aria-expanded={hint}>
                {hint ? 'Hide hint' : 'Need a hint?'}
              </button>
              {hint && <p className="soft small">{challenge.hint}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Live readout of every quantity the goal depends on. */
export function LiveGoal({ goal }: { goal: Condition }) {
  const { spec, session, ui } = useLab();
  const snap = useLabSnapshot(session);
  const keys = [...new Set(conditionQuantities(goal))];
  const shown = keys.flatMap((key) => spec.quantities.filter((q) => q.result === key || q.id === key).slice(0, 1));
  return (
    <p className="row-wrap">
      {shown.map((q) => (
        <span key={q.id} className="lab-chip">
          <span className="lab-symbol">{q.symbol}</span> = {formatQuantity(q, snap.results, ui.angleUnit)}
        </span>
      ))}
    </p>
  );
}
