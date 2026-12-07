'use client';
import { useEffect, useState } from 'react';
import { localDate } from '../../src/lib/daily';
import { allRuns, bestThisMonth } from '../../src/lib/run/progress';
import { bell, money, reportValue, topPercent } from '../../src/lib/run/score';
import { A } from './board';

/**
 * The hero: today's assignment on the ink clipboard at the board's centre.
 * Before and mid-run: the day, how far you are, the one yellow button. Filed:
 * the valuation and our scale's curve. On the filing itself the figure ticks
 * up from £1.0m while the marker drifts along the curve, both slowing into
 * the result; then the ring, the standing, the real deal it compares to.
 */
const MARKS = '<svg viewBox="0 0 500 753" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="rgba(251,246,234,.55)" stroke-width="1.6" vector-effect="non-scaling-stroke"><rect x="16" y="40" width="468" height="697"/><path d="M16 62A22 22 0 0 0 38 40M462 40A22 22 0 0 0 484 62M484 715A22 22 0 0 0 462 737M38 737A22 22 0 0 0 16 715M16 388.5H30M484 388.5H470"/></g></svg>';

export function Clipboard({ date, day, doneCount, total, streak, finished, score, reveal, onStart }: {
  date: string; day: number; doneCount: number; total: number; streak: number; finished: boolean; score: number; reveal: number | null; onStart: () => void;
}) {
  const report = reveal !== null || finished;
  return (
    <div className="hobj clip">
      <img src={`${A}clipboard.webp`} alt="" draggable={false} />
      <div className="sheet">
        <div className="marks" dangerouslySetInnerHTML={{ __html: MARKS }} />
        <div className="in">
          {report ? <Report key={reveal ?? 'filed'} r={reveal ?? score} animate={reveal !== null} date={date} day={day} /> : (
            <>
              <div className="eb">{date} · #{day}</div>
              <div className="t H">Today’s assignment</div>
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

/** Timeline (ms): the curve draws, then the count runs COUNT with a long slow tail, then each beat after it lands. */
const CURVE_AT = 500, COUNT_AT = 1100, COUNT = 6200, RING = 350, STAND = 1100, DEAL = 1800;
const tail = (u: number) => 1 - Math.pow(1 - u, 3.4);

function Report({ r, animate, date, day }: { r: number; animate: boolean; date: string; day: number }) {
  const [u, setU] = useState(animate ? 0 : 1);
  const [beat, setBeat] = useState(animate ? 0 : 3); // 1 ring, 2 standing, 3 the deal
  const [deal, setDeal] = useState<string | null>(null);
  useEffect(() => {
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { setU(1); setBeat(3); return; }
    let raf = 0;
    const t0 = performance.now() + COUNT_AT;
    const timers: number[] = [];
    const tick = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - t0) / COUNT));
      setU(x);
      if (x < 1) raf = requestAnimationFrame(tick);
      else [RING, STAND, DEAL].forEach((ms, k) => timers.push(window.setTimeout(() => setBeat(k + 1), ms)));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [animate]);
  useEffect(() => {
    fetch(`/api/run/deal?m=${Math.round(reportValue(r) * 10) / 10}`).then((x) => (x.ok ? x.json() : null)).then((d) => setDeal(d?.line ?? null), () => {});
  }, [r]);

  const rt = r * tail(u);
  const top = topPercent(r);
  const best = top > 50 ? bestThisMonth(allRuns(), localDate()) : null;
  return (
    <div className={`rep ${animate ? 'is-live' : ''}`} style={{ ['--curve-at' as string]: `${CURVE_AT}ms` }}>
      <div className="eb">Report · {date} · #{day}</div>
      <small>Valued at</small>
      <div className={`fig H ${beat >= 1 ? 'is-landed' : ''}`}>
        <span className="num">{money(reportValue(rt))}</span>
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden><path pathLength={1} d="M58 4C30 1 6 9 4 27s20 30 50 29 44-12 42-29C94 9 70 2 44 6" /></svg>
      </div>
      <div className={`tr ${beat >= 3 && deal ? 'on' : ''}`}>{deal ?? ' '}</div>
      <div className="scale">
        <small>On our scale</small>
        <Curve r={rt} />
        <div className={`topx ${top > 50 ? 'long' : ''} ${beat >= 2 ? 'on' : ''}`}>{top <= 50 ? `Top ${top}%` : best !== null ? `Best this month ${money(reportValue(best))}` : 'Filed'}</div>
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
