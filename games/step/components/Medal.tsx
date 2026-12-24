'use client';
import { useEffect, useRef, useState } from 'react';
import { GRADES, GRADE_WORD, gradeRank } from '../../../src/lib/chain/grade';
import type { CardNews } from '../../../src/lib/collection';
import type { Verdict } from '../lib/types';

/** Between one grade and the next, and how long the last is held before the answer comes up. */
const EVERY = 340;
const HOLD = 560;

/**
 * The verdict on the run's board: the grade's word over the pick steps up,
 * Basic first, and stops at the one earned. A miss is a ✕ on the photo. `play` false is the end of it.
 */
export default function Medal({ verdict, news, play, cap, onDone }: { verdict: Verdict; news?: CardNews; play: boolean; cap?: number; onDone: () => void }) {
  const held = verdict.held && verdict.grade !== null;
  const top = held ? gradeRank(verdict.grade!) : 0;
  const [at, setAt] = useState(play ? 0 : top);
  const [over, setOver] = useState(!play);
  const done = useRef(onDone);
  done.current = onDone;
  const timers = useRef<number[]>([]);

  const finish = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setAt(top); setOver(true);
    done.current();
  };

  useEffect(() => {
    if (!play) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    const wait = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    navigator.vibrate?.(12);
    for (let i = 1; i <= top; i++) wait(i * EVERY, () => { setAt(i); navigator.vibrate?.(i === top ? 28 : 12); });
    wait(Math.min(top * EVERY + HOLD, cap ?? Infinity), finish);
    return () => timers.current.forEach(clearTimeout);
    // One reveal per verdict: `play` only ever goes from true to false.
  }, [play]);

  if (!held) return <span className={`step-miss ${play ? 'is-landing' : ''}`} aria-label="Doesn’t fit">✕</span>;
  const grade = GRADES[at]!;
  return (
    <div className={`step-medal step-medal--${grade} ${at === top ? 'is-won' : ''} ${over ? 'is-over' : ''}`} onClick={over ? undefined : finish}>
      <b key={grade} className="step-medal__word">{GRADE_WORD[grade]}</b>
      {over && news ? <span className="slab__news">{news === 'new' ? 'New' : 'Upgraded'}</span> : null}
    </div>
  );
}
