'use client';
import { useEffect, useRef, useState } from 'react';
import { GRADES, GRADE_WORD, gradeRank } from '../../../src/lib/chain/grade';
import type { CardNews } from '../../../src/lib/collection';
import type { Verdict } from '../lib/types';
import Burst, { GRADE_CHALK } from './Burst';

/** The beat before each grade after Basic: the climb slows as it gets rarer, so the last steps are waited for. */
const STEP = [0, 260, 300, 380, 560] as const;
/** How long the landing is held before the answer comes up, by grade. */
const HOLD = [500, 650, 850, 1150, 1700] as const;
/** When the climb reaches each grade. */
const climb = (i: number) => STEP.slice(0, i + 1).reduce<number>((a, b) => a + b, 0);

/**
 * The verdict on the run's board: the grade's word over the pick climbs from
 * Basic, each in its own chalk, and lands on the one earned with a Burst the
 * size of the grade. A miss is a ✕ on the name. `play` false is the end of it.
 */
export default function Medal({ verdict, news, play, onAt, onDone }: { verdict: Verdict; news?: CardNews; play: boolean; /** Each rank as the climb reaches it. */ onAt?: (rank: number) => void; onDone: () => void }) {
  const held = verdict.held && verdict.grade !== null;
  const top = held ? gradeRank(verdict.grade!) : 0;
  const [at, setAt] = useState(play ? 0 : top);
  const [over, setOver] = useState(!play);
  const [landed, setLanded] = useState(!play);
  const done = useRef(onDone);
  done.current = onDone;
  const reach = useRef(onAt);
  reach.current = onAt;
  const timers = useRef<number[]>([]);

  const finish = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setAt(top); setLanded(true); setOver(true);
    reach.current?.(top);
    done.current();
  };

  useEffect(() => {
    if (!play) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !held) {
      if (!held) navigator.vibrate?.(12);
      timers.current.push(window.setTimeout(finish, held ? 0 : HOLD[0]));
      return () => timers.current.forEach(clearTimeout);
    }
    const wait = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const land = () => { setLanded(true); navigator.vibrate?.([10, 14, 20, [24, 40, 40], [30, 50, 30, 50, 90]][top] as number | number[]); };
    reach.current?.(0);
    if (top === 0) land(); else navigator.vibrate?.(8);
    for (let i = 1; i <= top; i++) wait(climb(i), () => { setAt(i); reach.current?.(i); if (i === top) land(); else navigator.vibrate?.(8 + i * 3); });
    wait(climb(top) + HOLD[top]!, finish);
    return () => timers.current.forEach(clearTimeout);
    // One reveal per verdict: `play` only ever goes from true to false.
  }, [play]);

  if (!held) return <span className={`step-miss ${play ? 'is-landing' : ''}`} aria-label="Doesn’t fit">✕</span>;
  const grade = GRADES[at]!;
  return (
    <div className={`step-medal step-medal--${grade} ${landed ? 'is-won' : ''} ${over ? 'is-over' : ''}`} style={{ '--chalk': GRADE_CHALK[grade], '--n': at } as React.CSSProperties} onClick={over ? undefined : finish}>
      {landed && play ? <Burst grade={verdict.grade!} /> : null}
      <b key={grade} className="step-medal__word">{GRADE_WORD[grade]}</b>
      {over && news ? <span className="slab__news">{news === 'new' ? 'New' : 'Upgraded'}</span> : null}
    </div>
  );
}
