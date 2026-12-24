'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { dayNumber, localDate } from '../../src/lib/daily';
import { markDone } from '../../src/lib/today';
import { addDay, allRuns, loadRunDay, RUN_START, saveRunDay, streakDates, streakOf, type RunDay } from '../../src/lib/run/progress';
import { money, reportValue, runScore } from '../../src/lib/run/score';
import { RUN_TASKS, type RunTaskDef, type RunTaskProps, type TaskId, type TaskResult } from '../../src/lib/run/tasks';
import GameHead from './GameHead';
import { Report } from './Report';
import { Reveal, type How } from './Reveal';
import { marksFor } from './reveal-scene';
import type { Preview } from './sample';
import JourneyDefs from './Defs';
import Wordmark from '../../components/Wordmark';
import Room, { type RoomHandle } from './Room';

/**
 * The daily run (journey.md). The room (Room.tsx) is the home page: tap the next
 * game on its board and you fly into it. The board behind it is the navy one, up
 * close: each game's real RunTask slides along it, and after the last one the
 * reveal is drawn on it, then the Report.
 * A finished day waits in the room, its value in the goal; a finished past day
 * (?date=) opens on its Report. The route hands in the RunTasks, and `kept`,
 * which reads what a game stores of the player's answers itself; this never
 * imports a game.
 */
const LEAVE_MS = 360;
/** A skinned game lays out at this width, then is zoomed to fill the space under the HUD (never past MAX_ZOOM). */
const SKIN_W = 960, MAX_ZOOM = 1.8;
/** A phone held upright: the skins lay out at the window's own width (skins.css "Phone"), unzoomed, and the panel scrolls. */
const PHONE = '(max-width: 599px)';

export default function Journey({ tasks, kept }: {
  tasks: Partial<Record<TaskId, ComponentType<RunTaskProps>>>;
  /** The player's answers a date, for the games that keep them outside the run's record. */
  kept: (date: string) => Partial<Record<TaskId, unknown>>;
}) {
  const list = RUN_TASKS.filter((t) => tasks[t.id]);
  const order = list.map((t) => t.id);
  const [date, setDate] = useState<string | null>(null);
  const [run, setRun] = useState<RunDay>({ results: {} });
  const [playing, setPlaying] = useState<number | null>(null); // the game on the board
  const [leaving, setLeaving] = useState(false), [along, setAlong] = useState(false); // this game goes off the board; this one came along it after another
  const [atReport, setAtReport] = useState(false);
  const [home, setHome] = useState(true); // the room is up, in front of the board
  const room = useRef<RoomHandle>(null);
  // The board behind the room is drawn (and its pictures fetched) from the first time a game or the report is opened.
  const [wall, setWall] = useState(false);
  if (!wall && (!home || playing !== null || atReport)) setWall(true);
  const [review, setReview] = useState(false); // a finished game reopened to see how it went: nothing is filed again
  const [how, setHow] = useState<How>('play');
  const [preview, setPreview] = useState<Preview | null>(null); // a day nobody played, for looking at the reveal and the Report
  const busy = useRef(false);
  const panelRef = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState(1);
  const [phone, setPhone] = useState(() => matchMedia(PHONE).matches);
  useEffect(() => {
    const mq = matchMedia(PHONE), on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // The day and the run so far. A past day already filed opens on its Report.
  useEffect(() => {
    const today = localDate(), q = new URLSearchParams(location.search), asked = q.get('date') ?? '';
    const real = /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) && addDay(asked, 0) === asked;
    const d = real && asked >= RUN_START && (asked < today || process.env.NODE_ENV === 'development') ? asked : today, r = loadRunDay(d);
    setDate(d);
    setRun(r);
    if (d !== today && r.score !== undefined && !q.has('reveal') && !q.has('report')) land();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const done = (k: number) => !!run.results[order[k]!];
  const finished = run.score !== undefined || order.every((id) => run.results[id]); // a filed day stays filed, whatever games the run has now
  const nextIdx = finished ? -1 : order.findIndex((id) => !run.results[id]);
  const score = run.score ?? (finished ? runScore(order.map((id) => run.results[id]!.score)) : 0);

  // A skinned game fills the space it has: its natural size (laid out at SKIN_W, unzoomed) against the wrap's.
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (playing === null || !el || phone) { setZoom(1); return; }
    const wrap = el.parentElement!;
    const fit = () => {
      const h = el.scrollHeight, aw = wrap.clientWidth, ah = wrap.clientHeight;
      if (h <= 0) return;
      const z = Math.min(MAX_ZOOM, aw / SKIN_W, (ah - 1) / h);
      // Text rounds differently at each zoom, so the height shifts a little: a hair more room is left alone, or two sizes chase each other for ever.
      setZoom((was) => (z < was || z > was * 1.01 ? z : was));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el); ro.observe(wrap);
    fit();
    return () => ro.disconnect();
  }, [playing, phone]);

  // ---------- The run ----------
  /** From the room, into game `i`'s drawing: the game is already in place behind it. */
  async function enter(i: number, again = false) {
    if (busy.current) return;
    busy.current = true;
    setWall(true);
    setReview(again); setAlong(false);
    await room.current!.leave(i, () => { setHome(false); setPlaying(i); });
    busy.current = false;
  }

  function file(i: number, def: RunTaskDef, result: TaskResult) {
    if (!date) return;
    const cur = loadRunDay(date); // fresh: tasks keep their own mid-task state in the same record
    const results = { ...cur.results, [def.id]: result };
    const last = order.every((id) => results[id]);
    const next: RunDay = last ? { ...cur, results, finishedOn: localDate(), score: runScore(order.map((id) => results[id]!.score)) } : { ...cur, results };
    saveRunDay(date, next);
    if (last) markDone('run', date);
    setLeaving(true);
    window.setTimeout(() => {
      setRun(next); setLeaving(false);
      if (!last) { setAlong(true); setPlaying(i + 1); return; }
      setPlaying(null); setHow('play'); setAtReport(true);
    }, LEAVE_MS);
  }

  /** The Report of a day already filed, straight there. */
  function land() { setHome(false); setHow('settled'); setAtReport(true); }

  /** Through the goal, from the room: to the filed report, or to a sample day's reveal. */
  async function openReport(as: How = 'settled') {
    if (busy.current) return;
    busy.current = true;
    if (as === 'settled') setPreview(null);
    setWall(true); setHow(as);
    await room.current!.leave('goal', () => { setHome(false); setAtReport(true); });
    busy.current = false;
  }

  /** Back to the room, out of the drawing (or the goal) you went in by; what is behind clears once it is covered. */
  async function toRoom() {
    if (busy.current) return;
    busy.current = true;
    await room.current!.arrive(playing ?? 'goal');
    setHome(true); setPlaying(null); setAtReport(false); setReview(false);
    busy.current = false;
  }

  // ?reveal=74 plays a sample day's reveal, ?report=74 opens on its Report: nothing is saved. Any other R has marks but no answers.
  const previewed = useRef(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search), key = q.has('reveal') ? 'reveal' : q.has('report') ? 'report' : null, r = key ? Number(q.get(key)) : 0;
    if (!key || !(r > 0 && r <= 100) || previewed.current) return;
    previewed.current = true;
    void import('./sample').then(({ sampleAt }) => {
      const marks = marksFor(r), today = localDate();
      const bare: RunDay = { score: r, finishedOn: today, results: Object.fromEntries(order.map((id, k) => [id, { score: marks[k]! }])) };
      setPreview(sampleAt(r) ?? { date: today, run: bare, runs: { [today]: bare }, kept: {} });
      if (key === 'reveal') window.setTimeout(() => void openReport('play'), 400); else land();
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Render ----------
  const today = localDate();
  const labelOf = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  const runs = allRuns(), streak = date ? streakOf(streakDates(runs), today).current : 0;
  const best = Object.values(runs).reduce<number | null>((m, r) => (r.score === undefined ? m : Math.max(m ?? 0, r.score)), null);
  /** The seven days before this one, for the binders. The room may show a day before the first run: it has nothing to open. */
  const week = date ? Array.from({ length: 7 }, (_, i) => addDay(date, i - 7)).filter((d) => d >= RUN_START).map((d) => {
    const r = runs[d];
    return { date: d, day: labelOf(d), r: r?.score, says: r?.score !== undefined ? money(reportValue(r.score)) : Object.keys(r?.results ?? {}).length ? 'Finish' : 'Play' };
  }) : [];
  const days = Object.fromEntries(Object.entries(runs).map(([d, r]) => {
    const n = Object.keys(r.results).length;
    return [d, r.score !== undefined ? { r: r.score, says: money(reportValue(r.score)) } : n ? { left: order.length - n } : {}];
  }));
  const Task = playing !== null ? tasks[order[playing]!]! : null;
  // What the reveal and the Report are of: this day, or a sample.
  const of = preview ?? (date && finished ? { date, run, runs: allRuns(), kept: { ...run.items, ...kept(date) } } : null);
  const filed = of ? list.filter((t) => of.run.results[t.id]) : [];
  const after = playing !== null ? list[playing + 1] : undefined;

  return (
    <div className={`jy ${wall ? 'jy-board-bg' : ''} ${playing !== null ? 'is-ingame is-playing is-skin' : ''} ${home ? 'is-home' : ''}`}>
      {wall ? <JourneyDefs /> : null}
      {atReport && of ? (
        <Reveal key={of.date} how={how} title={`${labelOf(of.date)} · #${dayNumber(of.date)}`} games={filed.map((t) => ({ id: t.id, name: t.name, mark: of.run.results[t.id]!.score }))}>
          <Report {...of} games={filed} today={preview ? preview.date : today} />
        </Reveal>
      ) : null}
      {/* The window's light, over the cards and the chalk alike (skins.css). */}
      {wall ? <div className="jy-light" aria-hidden /> : null}

      <header className="jy-bar" inert={home}>
        {playing !== null ? <GameHead id={list[playing]!.id} at={playing} of={list.length} /> : <a className="jy-wm H" href="/" aria-label="FootballScouted"><Wordmark /></a>}
        <nav><button type="button" className="jy-board" onClick={() => void toRoom()}>Back</button></nav>
      </header>

      {Task && playing !== null && date ? (
        <div className="jy-panel-wrap">
          <section ref={panelRef} className={`jy-panel run jy-panel--skin jy-skin-${order[playing]} ${leaving ? 'is-leaving' : along ? 'is-along' : ''}`} key={order[playing]}
            style={(phone ? {} : { width: SKIN_W, zoom, '--z': zoom }) as CSSProperties}>
            <Task date={date} def={list[playing]!} next={review ? 'Back' : after ? `Next: ${after.name}` : 'File the report'}
              onDone={(res) => (review ? void toRoom() : file(playing, list[playing]!, res))} />
          </section>
        </div>
      ) : null}

      <Room ref={room} list={list} date={date} next={nextIdx} hidden={!home} stats={{ streak, best: best === null ? null : money(reportValue(best)) }} value={finished ? money(reportValue(score)) : null}
        week={week} days={days} scores={Object.fromEntries(Object.entries(run.results).map(([id, x]) => [id, x.score]))}
        onPlay={(i) => void enter(i, done(i))} onReport={() => void openReport()} />

      {process.env.NODE_ENV !== 'production' && !atReport ? (
        <div className="jy-dev">
          <button type="button" onClick={() => { if (date) { saveRunDay(date, { results: {} }); location.href = '/journey'; } }}>Reset today</button>
          <button type="button" onClick={() => { location.href = '/journey?reveal=74'; }}>Reveal 74</button>
          <button type="button" onClick={() => { location.href = '/journey?reveal=48'; }}>Reveal 48</button>
          <button type="button" onClick={() => { location.href = '/journey?report=74'; }}>Report 74</button>
        </div>
      ) : null}
    </div>
  );
}
