'use client';
import { type CSSProperties } from 'react';
import { GRADES, GRADE_WORD, gradeRank, type Grade } from '../../../src/lib/chain/grade';
import { GRADE_CHALK } from './Burst';

/**
 * The five grades along a chalk line, common to rare. Before a pick it is
 * the rule ("Rarer is worth more"); after one it fills to the grade earned.
 * `at` is how far the fill has got: a rank, or -1 for none.
 */
export default function Ladder({ at, won }: { at: number; won: Grade | null }) {
  const top = won ? gradeRank(won) : -1;
  return (
    <div className={`step-ladder ${won ? 'is-played' : ''}`} style={{ '--at': Math.max(0, at) } as CSSProperties}>
      {won ? null : <p className="step-ladder__say">Rarer is worth more</p>}
      <svg className="step-ladder__line" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden>
        <path d="M2 8 Q120 4 220 7 T398 6" />
        {won ? null : <path d="M389 1 L399 6 L389 12" />}
      </svg>
      <ol>
        {GRADES.map((g, i) => (
          <li key={g} className={`${i <= at ? 'is-lit' : ''} ${i === at && at === top ? 'is-won' : ''}`} style={{ '--chalk': GRADE_CHALK[g], '--n': i } as CSSProperties} aria-current={i === top ? 'true' : undefined}>
            <i /><span>{GRADE_WORD[g]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
