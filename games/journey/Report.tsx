'use client';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Countdown, useShare } from '../../components/run/parts';
import { dayNumber, localDate, shortDate } from '../../src/lib/daily';
import { addDay, recordOf, RUN_START, type RunDay } from '../../src/lib/run/progress';
import type { RecapLine, RecapRound } from '../../src/lib/run/recap';
import { bestFind, boosts, markOf, money, reportValue, runScore, shareLine } from '../../src/lib/run/score';
import type { RunTaskDef, TaskId } from '../../src/lib/run/tasks';
import './report.css';

/**
 * The Report: what follows the reveal (Reveal.tsx puts it under the card on
 * a phone, beside it on a laptop). Share, the games with each round's answer
 * beside yours, your best find, your record, what is next, the archive. It
 * knows nothing about any one game: the rounds come from /api/run/recap.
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

  const scores = games.map((g) => run.results[g.id]!.score), added = boosts(scores);
  const record = recordOf(runs, today), find = bestFind(run.results);
  const [said, share] = useShare(() => shareLine({ day: dayNumber(date), archive: date !== today, r: run.score ?? runScore(scores), marks: scores.map(markOf), streak: record.streak }));
  const past = Array.from({ length: ARCHIVE_DAYS }, (_, k) => addDay(today, -1 - k)).filter((d) => d >= RUN_START && d !== date);

  return (
    <div className="rp">
      <button type="button" className="rp-share" onClick={share}><span aria-live="polite">{said ?? 'Share'}</span></button>

      <ul className="rp-list" aria-label="The games">
        {games.map((g, k) => {
          const rounds = recap?.[g.id];
          return (
            <Fold key={g.id} closed={recap !== undefined && recap !== null && !rounds}
              head={<><span className="rp-name">{g.name}</span><span className="rp-mark">{Math.round(scores[k]!)}</span><span className="rp-add">+{money(added[k]!)}</span></>}>
              {rounds ? rounds.map((r, i) => <Round key={i} r={r} />) : recap === null
                ? <p className="rp-wait">The answers didn’t load. <button type="button" onClick={() => setTries(tries + 1)}>Try again</button></p>
                : <p className="rp-wait">Loading…</p>}
            </Fold>
          );
        })}
      </ul>

      {find ? <section className="rp-sec"><h2>Best find</h2><p className="rp-find">{find}</p></section> : null}

      <section className="rp-sec">
        <h2>Your record</h2>
        <dl className="rp-rec">
          <div><dt>Streak</dt><dd>{record.streak} {record.streak === 1 ? 'day' : 'days'}</dd></div>
          <div><dt>Played</dt><dd>{record.played}</dd></div>
          <div><dt>Average</dt><dd>{money(record.average)}</dd></div>
          <div><dt>Best</dt><dd>{money(record.best)}</dd></div>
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

/** A row that opens. `closed`: nothing to open it on (a day whose games are gone). */
function Fold({ head, children, closed = false }: { head: ReactNode; children: ReactNode; closed?: boolean }) {
  const [open, setOpen] = useState(false), id = useId();
  if (closed) return <li><div className="rp-row">{head}<span className="rp-chev" /></div></li>;
  return (
    <li className={open ? 'is-open' : undefined}>
      <button type="button" className="rp-row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {head}<svg className="rp-chev" viewBox="0 0 16 16" aria-hidden><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
      </button>
      <div className="rp-fold" id={id} inert={!open}><div>{children}</div></div>
    </li>
  );
}

function Round({ r }: { r: RecapRound }) {
  return (
    <section className="rp-round">
      <h3>{r.title}</h3>
      {r.sub ? <p className="rp-sub">{r.sub}</p> : null}
      <div className={`rp-cols ${r.you ? '' : 'is-one'}`}>
        {r.you ? <Lines label="You" lines={r.you} /> : null}
        <div>
          <Lines label={r.label ?? 'Answer'} lines={r.answer} />
          {r.also ? <Lines {...r.also} /> : null}
        </div>
      </div>
      {r.spot ? <Spots {...r.spot} /> : null}
      {r.fact ? <p className="rp-fact">{r.fact}</p> : null}
    </section>
  );
}

function Lines({ label, lines }: { label: string; lines: readonly RecapLine[] }) {
  return (
    <div>
      <h4>{label}</h4>
      <ul>
        {lines.map((l, i) => (
          <li key={i} className={l.ok === false ? 'is-no' : undefined}>
            {l.ok === undefined ? null : <svg viewBox="0 0 16 16" role="img" aria-label={l.ok ? 'Right' : 'Wrong'}><path d={l.ok ? 'M3 8.5l3.4 3.4L13 4.8' : 'M4 4l8 8M12 4l-8 8'} /></svg>}
            <span>{l.text}{l.note ? <small> {l.note}</small> : null}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Where it was struck from and where you put it: metres, the goal at the top. */
function Spots({ at, pin }: NonNullable<RecapRound['spot']>) {
  const deep = Math.min(52.5, Math.max(24, at.y + 7, (pin?.y ?? 0) + 7));
  const tag = (p: { x: number; y: number }, other: { x: number } | null, text: string) => {
    const left = other !== null && p.x < other.x; // each label on the side away from the other
    return <text x={p.x + (left ? -2.4 : 2.4)} y={p.y + 1.2} textAnchor={left ? 'end' : 'start'}>{text}</text>;
  };
  return (
    <svg className="rp-pitch" viewBox={`-1 -3 70 ${deep + 3}`} role="img" aria-label={pin ? 'The shot and your pin on the pitch' : 'The shot on the pitch'}>
      <path d={`M0 ${deep}V0H68V${deep}M13.84 0V16.5H54.16V0M24.84 0V5.5H43.16V0M30.34 0V-2.4H37.66V0M26.7 16.5A9.15 9.15 0 0 0 41.3 16.5`} />
      {pin ? <><line x1={pin.x} y1={pin.y} x2={at.x} y2={at.y} /><circle className="you" cx={pin.x} cy={pin.y} r={1.5} />{tag(pin, at, 'You')}</> : null}
      <circle cx={at.x} cy={at.y} r={1.5} />{tag(at, pin, 'Shot')}
    </svg>
  );
}
