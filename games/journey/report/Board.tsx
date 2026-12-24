'use client';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { RecapRound } from '../../../src/lib/run/recap';
import { bandOf, bandWord, boosts, GRADE_COLOUR, money, reportValue, runScore } from '../../../src/lib/run/score';
import type { RunTaskDef, TaskId } from '../../../src/lib/run/tasks';
import { ICON } from '../reveal-scene';
import { Arrow } from './bits';
import { Link } from './Link';
import { Mole, Order, Rumours, Season, Shot } from './rounds';

/**
 * The day's games as a board. On top the day at a glance: each game's own chalk drawing, standing as high
 * as you did in it, with what it earned. Under it one round at a time. The arrow, a swipe or a drawing moves it; past a
 * game's last round comes the next game. Every page is the same size, so
 * nothing on the Report moves as it turns.
 */
interface Page { g: number; r: RecapRound | null; i: number; of: number }

export function Board({ date, games, scores, recap, onRetry }: {
  date: string; games: readonly RunTaskDef[]; scores: readonly number[];
  /** Undefined while it loads, null when it did not. */
  recap: Partial<Record<TaskId, RecapRound[]>> | null | undefined;
  onRetry: () => void;
}) {
  const track = useRef<HTMLDivElement>(null), [at, setAt] = useState(0);
  // A game with nothing to show (its answers are gone) keeps a page: its drawing still says what it earned.
  const pages = useMemo(() => games.flatMap((game, g): Page[] => {
    const rounds = recap?.[game.id] ?? [];
    return rounds.length ? rounds.map((r, i) => ({ g, r, i, of: rounds.length })) : [{ g, r: null, i: 0, of: 1 }];
  }), [games, recap]);
  const page = pages[Math.min(at, pages.length - 1)]!, game = games[page.g]!, added = boosts(scores);
  const total = reportValue(runScore(scores));

  // The rounds arrive after the board: back to the first page of the game it was on.
  const on = useRef(0);
  on.current = page.g;
  useEffect(() => {
    const to = pages.findIndex((p) => p.g === on.current), el = track.current!;
    el.scrollLeft = to * el.clientWidth; setAt(to);
  }, [pages]);
  useEffect(() => {
    const el = track.current!, ro = new ResizeObserver(() => { el.scrollLeft = seen.current * el.clientWidth; });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const seen = useRef(0);
  seen.current = at;

  function go(to: number) {
    const el = track.current!;
    if (to < 0 || to >= pages.length || to === at) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, jump = () => { setAt(to); el.scrollTo({ left: to * el.clientWidth, behavior: 'instant' }); };
    if (still) jump();
    else if (Math.abs(to - at) === 1) el.scrollTo({ left: to * el.clientWidth, behavior: 'smooth' });
    // Further than a page: one gives way to the other, rather than the whole day flying past.
    else void el.animate({ opacity: [1, 0] }, { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished.then((out) => { jump(); out.cancel(); el.animate({ opacity: [0, 1], transform: [`translateX(${to > at ? 18 : -18}px)`, 'none'] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }, () => {});
  }
  const first = (g: number) => pages.findIndex((p) => p.g === g);

  /** What the day would have come to with another mark in one of Trace the link's rounds, against what it did. */
  const worth = (g: number, was: number, of: number) => (mark: number) => reportValue(runScore(scores.map((s, k) => (k === g ? s + (mark - was) / of : s)))) - total;

  return (
    <section className="rp-board" aria-label="The games">
      <div className="rp-mags" role="tablist">
        {games.map((g, k) => (
          <button key={g.id} type="button" role="tab" aria-selected={k === page.g} aria-label={`${g.name}, ${Math.round(scores[k]!)} out of 100, ${money(added[k]!)}`} onClick={() => go(first(k))}>
            <span style={{ '--at': scores[k]! / 100, '--c': GRADE_COLOUR[bandOf(scores[k]!)], '--k': k } as CSSProperties}><i /><img src={`/journey/room/chalk-${ICON[g.id]}.webp`} alt="" draggable={false} /></span><b>{money(added[k]!)}</b>
          </button>
        ))}
      </div>
      <div className="rp-head" key={game.id}><h2>{game.name}</h2><em style={{ color: GRADE_COLOUR[bandOf(scores[page.g]!)] }}>{bandWord(scores[page.g]!)}</em><span><b>{Math.round(scores[page.g]!)}</b>/100</span></div>
      <div className="rp-track" ref={track} onScroll={(e) => { const el = e.currentTarget, k = Math.round(el.scrollLeft / el.clientWidth); if (k !== at && k < pages.length) setAt(k); }}>
        {pages.map((p, k) => (
          <div key={`${games[p.g]!.id}${p.i}`} className="rp-slide" inert={k !== at} aria-hidden={k !== at}>
            {p.r ? view(p, k) : recap === null
              ? <div className="rp-pg rp-none"><button type="button" onClick={onRetry}>Try again</button></div>
              : <div className={`rp-pg rp-none ${recap === undefined ? 'is-loading' : ''}`}><img src={`/journey/room/chalk-${ICON[games[p.g]!.id]}.webp`} alt="" /></div>}
          </div>
        ))}
      </div>
      <div className="rp-nav">
        <button type="button" className="is-back" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Back"><Arrow /></button>
        <span className="rp-dots" role="img" aria-label={`${page.i + 1} of ${page.of}`}>{page.of > 1 ? Array.from({ length: page.of }, (_, i) => <i key={i} className={i === page.i ? 'is-on' : undefined} />) : null}</span>
        <button type="button" onClick={() => go(at + 1)} disabled={at === pages.length - 1} aria-label="Next"><Arrow /></button>
      </div>
    </section>
  );

  function view(p: Page, k: number) {
    const r = p.r!;
    switch (r.kind) {
      case 'rumours': return <Rumours r={r} />;
      case 'link': return <Link r={r} date={date} worth={worth(p.g, r.mine?.mark ?? 0, p.of)} away={k !== at} />;
      case 'shot': return <Shot r={r} />;
      case 'mole': return <Mole r={r} />;
      case 'season': return <Season r={r} />;
      case 'order': return (
        <Order r={r} tabs={(
          <div className="rp-tabs" role="tablist">
            {pages.map((x, j) => (x.g === p.g && x.r?.kind === 'order' ? <button key={j} type="button" role="tab" aria-selected={j === k} onClick={() => go(j)}>{x.r.tab}</button> : null))}
          </div>
        )} />
      );
    }
  }
}
