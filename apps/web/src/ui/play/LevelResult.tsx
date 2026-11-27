'use client';

import Link from 'next/link';
import { Ring } from '@/ui/primitives/Ring';

/** End of a level: score, stars, XP earned, and where to go next. */
export function LevelResult(props: { score: number; max: number; passed: boolean; stars: 0 | 1 | 2 | 3; xp: number; passMark: number; nextLevelId: string | null; chapterId: string; onRetry(): void }) {
  const { score, max, passed, stars, xp, passMark, nextLevelId, chapterId, onRetry } = props;
  const percent = max > 0 ? Math.round((score / max) * 100) : 100;
  return (
    <section className="level-result" aria-labelledby="result-title">
      <Ring value={percent} size={120} stroke={12} hue={passed ? 'good' : 'warn'} label="Level score">
        <span className="c-ring-big">{percent}</span>
        <span className="c-ring-small">of 100</span>
      </Ring>
      <h2 id="result-title">{passed ? 'Level passed' : 'Not passed yet'}</h2>
      <p>
        {score} of {max} marks · pass mark {Math.round(passMark * 100)}%
      </p>
      <p aria-label={`${stars} of 3 stars`} className="stars">
        {'★'.repeat(stars)}
        <span className="stars-empty">{'★'.repeat(3 - stars)}</span>
      </p>
      <p>+{xp} XP</p>
      <div className="row-wrap">
        {passed && nextLevelId ? (
          <Link className="btn btn-primary" href={`/play/?level=${nextLevelId}`}>
            Next level
          </Link>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
        <Link className="btn btn-ghost" href={`/learn/chapter/?id=${chapterId}`}>
          Back to chapter
        </Link>
      </div>
    </section>
  );
}
