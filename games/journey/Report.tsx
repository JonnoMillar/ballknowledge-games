'use client';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Countdown, useShare } from '../../components/run/parts';
import { dayNumber, localDate, shortDate } from '../../src/lib/daily';
import { addDay, recordOf, RUN_START, type RunDay } from '../../src/lib/run/progress';
import type { RecapRound } from '../../src/lib/run/recap';
import { markOf, money, reportValue, runScore, shareLine } from '../../src/lib/run/score';
import type { RunTaskDef, TaskId } from '../../src/lib/run/tasks';
import { Board } from './report/Board';
import './report.css';

/**
 * The Report: what follows the reveal (Reveal.tsx puts it under the card on
 * a phone, beside it on a laptop). Share, the games as pictures one round at
 * a time (report/Board.tsx), your record, what is next, the archive. The
 * rounds come from /api/run/recap.
 */
type Recap = Partial<Record<TaskId, RecapRound[]>>;
const ARCHIVE_DAYS = 7;

export function Report({ date, run, runs, kept, games, today }: {
  date: string; run: RunDay; runs: Record<string, RunDay>;
  /** What the player answered, per game, as each game keeps it. */
  kept: Partial<Record<TaskId, unknown>>;
  /** The games this run finished, in order. */
  games: readonly RunTaskDef[];
  /** The player's date (a preview passes its own). */
  today: string;
}) {
  const [recap, setRecap] = useState<Recap | null | undefined>(undefined);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let dead = false;
    setRecap(undefined);
    // Finished games only: an answer never leaves the server for one still to play.
    const ask = Object.fromEntries(games.map((g) => [g.id, kept[g.id] ?? null]));
    fetch('/api/run/recap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date, games: ask }) })
      .then((r) => (r.ok ? (r.json() as Promise<Recap>) : null), () => null).then((d) => { if (!dead) setRecap(d); });
    return () => { dead = true; };
  }, [date, tries]); // eslint-disable-line react-hooks/exhaustive-deps

  const scores = games.map((g) => run.results[g.id]!.score);
  const record = recordOf(runs, today);
  const [said, share] = useShare(() => shareLine({ day: dayNumber(date), archive: date !== today, r: run.score ?? runScore(scores), marks: scores.map(markOf), streak: record.streak }));
  const past = Array.from({ length: ARCHIVE_DAYS }, (_, k) => addDay(today, -1 - k)).filter((d) => d >= RUN_START && d !== date);

  return (
    <div className="rp">
      <button type="button" className="rp-share" onClick={share}><span aria-live="polite">{said ?? 'Share'}</span></button>

      <Board date={date} games={games} scores={scores} recap={recap} onRetry={() => setTries(tries + 1)} />

      <section className="rp-sec">
        <h2>Your record</h2>
        <dl className="rp-rec">
          <div><dt>Streak</dt><dd>{record.streak} {record.streak === 1 ? 'day' : 'days'}</dd></div>
          <div><dt>Played</dt><dd>{record.played}</dd></div>
          <div><dt>Average</dt><dd className="is-money">{money(record.average)}</dd></div>
          <div><dt>Best</dt><dd className="is-money">{money(record.best)}</dd></div>
        </dl>
      </section>

      <div className="rp-next">{runs[today]?.score === undefined ? <a href="/">Play today’s assignment</a> : <Countdown />}</div>

      {past.length ? (
        <ul className="rp-list" aria-label="Past assignments">
          <Fold head={<span className="rp-name">Archive</span>}>
            <ul className="rp-days">
              {past.map((d) => (
                <li key={d}><a href={`?date=${d}`}>
                  <span>#{dayNumber(d)}</span><span className="rp-name">{shortDate(d)}</span>
                  <b>{runs[d]?.score !== undefined ? money(reportValue(runs[d]!.score!)) : Object.keys(runs[d]?.results ?? {}).length ? 'Continue' : 'Play'}</b>
                </a></li>
              ))}
            </ul>
          </Fold>
        </ul>
      ) : null}
      <a className="rp-more" href="/games">Other games</a>
    </div>
  );
}

/** A row that opens. */
function Fold({ head, children }: { head: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false), id = useId();
  return (
    <li className={open ? 'is-open' : undefined}>
      <button type="button" className="rp-row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {head}<svg className="rp-chev" viewBox="0 0 16 16" aria-hidden><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
      </button>
      <div className="rp-fold" id={id} inert={!open}><div>{children}</div></div>
    </li>
  );
}
