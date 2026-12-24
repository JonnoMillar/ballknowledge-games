'use client';
import { useEffect, useState } from 'react';
import { localDate } from '../../src/lib/daily';
import { allRuns, bestThisMonth } from '../../src/lib/run/progress';
import { bell, money, reportValue, topPercent } from '../../src/lib/run/score';
import { A } from './board';

/**
 * The hero: today's assignment, a typed sheet pinned at the board's centre (memo.webp, the blank pitch sheet turned
 * upright), where the string starts and ends.
 * Before and mid-run: the day, how far you are, the one yellow button. Filed:
 * the valuation, the real deal it compares to, our scale's curve and the
 * standing. The filing itself plays on Reveal.tsx's card; until that is done
 * (`held`) the sheet stays blank: `soft`, it was already showing the figure
 * and fades instead.
 */

export function Clipboard({ date, day, doneCount, total, streak, finished, score, held, soft, past, onStart }: {
  date: string; day: number; doneCount: number; total: number; streak: number; finished: boolean; score: number; held: boolean; soft: boolean; past: boolean; onStart: () => void;
}) {
  const report = held || finished;
  return (
    <div className="hobj clip">
      <img className="paper" src={`${A}memo.webp`} alt="" draggable={false} />
      <img className="pin" src={`${A}pin-head.webp`} alt="" draggable={false} />
      <div className="sheet">
        <div className="in">
          {report ? <Report r={score} held={held} soft={soft} date={date} day={day} /> : (
            <>
              <div className="eb">{date} · #{day}</div>
              <div className="t H">{past ? 'Assignment' : 'Today’s assignment'}</div>
              <div className="s">{doneCount ? `${doneCount} of ${total} done` : `${total} games · about 6 min`}</div>
              <div className="s s2">Each game out of 100</div>
              {streak ? <div className="s s2">{streak}-day streak</div> : null}
              <button type="button" className="go" onClick={(e) => { e.stopPropagation(); onStart(); }}>{doneCount ? 'Continue' : 'Start'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Report({ r, held, soft, date, day }: { r: number; held: boolean; soft: boolean; date: string; day: number }) {
  const [deal, setDeal] = useState<string | null>(null);
  useEffect(() => {
    fetch(`/api/run/deal?m=${Math.round(reportValue(r) * 10) / 10}`).then((x) => (x.ok ? x.json() : null)).then((d) => setDeal(d?.line ?? null), () => {});
  }, [r]);
  const top = topPercent(r);
  const best = top > 50 ? bestThisMonth(allRuns(), localDate()) : null;
  return (
    <div className={`rep ${held ? 'is-held' : ''} ${soft ? 'is-soft' : ''}`}>
      <div className="eb">Report · {date} · #{day}</div>
      <small>Valued at</small>
      <div className="fig H is-landed">
        <span className="num">{money(reportValue(r))}</span>
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden><path pathLength={1} d="M58 4C30 1 6 9 4 27s20 30 50 29 44-12 42-29C94 9 70 2 44 6" /></svg>
      </div>
      <div className={`tr ${deal ? 'on' : ''}`}>{deal ?? ' '}</div>
      <div className="scale">
        <small>On our scale</small>
        <Curve r={r} />
        <div className={`topx on ${top > 50 ? 'long' : ''}`}>{top <= 50 ? `Top ${top}%` : best !== null ? `Best this month ${money(reportValue(best))}` : 'Filed'}</div>
      </div>
    </div>
  );
}

/** Our scale's bell (mean 60, sd 15), no axis numbers, the marker at r. */
function Curve({ r }: { r: number }) {
  const Wc = 200, Hc = 40, X = (x: number) => ((x - 15) / 90) * Wc, Y = (x: number) => Hc - 3 - bell(x) * (Hc - 8);
  const pts: string[] = [];
  for (let x = 15; x <= 105; x += 2) pts.push(`${X(x).toFixed(1)},${Y(x).toFixed(1)}`);
  const mx = X(Math.max(15, r)), my = Y(Math.max(15, r));
  return (
    <svg className="curve" viewBox={`0 0 ${Wc} ${Hc}`} preserveAspectRatio="none" aria-hidden>
      <path className="area" d={`M0,${Hc - 3} L${pts.join(' L')} L${Wc},${Hc - 3}Z`} />
      <path className="line" pathLength={1} d={`M${pts.join(' L')}`} />
      <line className="base" x1={0} x2={Wc} y1={Hc - 3} y2={Hc - 3} />
      <line className="mk" x1={mx} x2={mx} y1={my - 5} y2={Hc - 3} />
      <circle className="dot" cx={mx} cy={my} r={3.6} />
    </svg>
  );
}
