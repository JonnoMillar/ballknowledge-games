'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { dayNumber, localDate } from '../../src/lib/daily';
import { markDone } from '../../src/lib/today';
import { addDay, allRuns, loadRunDay, RUN_START, saveRunDay, streakDates, streakOf, type RunDay } from '../../src/lib/run/progress';
import { markOf, MARK_WORD, money, reportValue, runScore } from '../../src/lib/run/score';
import { RUN_TASKS, type RunTaskDef, type RunTaskProps, type TaskId, type TaskResult } from '../../src/lib/run/tasks';
import { A, CORK, FRAME, H, heroRect, itemRect, ITEMS, PIECES, STOPWATCH, threadPaths, W, XI_LINES_URL } from './board';
import { createCamera, type Camera, type ViewKey } from './camera';
import { Clipboard } from './Clipboard';
import { Report } from './Report';
import { Reveal, type How } from './Reveal';
import { marksFor } from './reveal-scene';
import type { Preview } from './sample';
import JourneyDefs from './Defs';
import Wordmark from '../../components/Wordmark';
import { Watch } from './Watch';
import Room, { type RoomHandle } from './Room';

/**
 * The daily run (journey.md). The room (Room.tsx) is the home page: tap the next
 * game on its board and you fly into it. Each game's real RunTask plays on the
 * board behind it, and after the last one the reveal plays, then the Report.
 * A finished day waits in the room, its value in the goal; a finished past day
 * (?date=) opens on its Report. The route hands in the RunTasks, and `kept`,
 * which reads what a game stores of the player's answers itself; this never
 * imports a game.
 */
type Fit = { hit: [number, number, number, number]; hs: number; hx: number; hy: number };
const LEAVE_MS = 360;
/** Games restyled onto their own pieces (journey.css, "Skins"): no paper sheet, the board item gives way to the live pieces. */
const SKINNED: ReadonlySet<TaskId> = new Set(['spoofed', 'step', 'order', 'pin', 'mole', 'season']);
/** A skinned game lays out at this width, then is zoomed to fill the space under the HUD (never past MAX_ZOOM). */
const SKIN_W = 960, MAX_ZOOM = 1.8;
/** A phone held upright: the skins lay out at the window's own width (journey.css "Phone"), unzoomed, and the panel scrolls. */
const PHONE = '(max-width: 599px)';
/** A touch moved this far (px) is a drag of the board, not a tap. */
const DRAG_PX = 8;
/** Each item's pieces, built once: React 19 sets innerHTML again whenever the {__html} object is new, which would rebuild
    the pieces on every render and cut their transitions short (Odd Man Out's photo lifting off its pin). */
const PIECE_HTML = Object.fromEntries(Object.entries(PIECES).map(([id, f]) => [id, { __html: f() }])) as Record<TaskId, { __html: string }>;

/** Keepsakes on the cork: [sprite, x %, y %, width %, aspect, tilt deg, pinned]. Placed in gaps the games leave. */
const KEEPS: [string, number, number, number, number, number, boolean][] = [
  ['tickets', 39, 9.2, 6, 856 / 599, -5, true], ['postcard', 40.6, 43.2, 6.4, 886 / 620, 3.5, true],
  ['fixtures', 62.6, 40.4, 4, 616 / 708, 2, true], ['badge', 63.7, 10.4, 2.5, 1, 0, false],
];

/** The window's clouds: [sprite, width % of the sky, top %, seconds to cross, where it starts, % of the sky]. */
const CLOUDS: [number, number, number, number, number][] = [[1, 28, 0, 140, 10], [4, 18, 36, 110, 62], [6, 32, -8, 170, -30], [3, 22, 22, 125, 38]];

export default function Journey({ tasks, kept }: {
  tasks: Partial<Record<TaskId, ComponentType<RunTaskProps>>>;
  /** The player's answers a date, for the games that keep them outside the run's record. */
  kept: (date: string) => Partial<Record<TaskId, unknown>>;
}) {
  const list = RUN_TASKS.filter((t) => tasks[t.id]);
  const order = list.map((t) => t.id);
  const [date, setDate] = useState<string | null>(null);
  const [run, setRun] = useState<RunDay>({ results: {} });
  const [inGame, setInGame] = useState<number | null>(null); // the item the camera is on (lifted flat)
  const [playing, setPlaying] = useState<number | null>(null); // the panel is up
  const [leaving, setLeaving] = useState(false);
  const [atReport, setAtReport] = useState(false);
  const [home, setHome] = useState(true); // the room is up, in front of the board
  const room = useRef<RoomHandle>(null);
  // The board behind the room is drawn (and its pictures fetched) from the first time a game or the report is opened.
  const [wall, setWall] = useState(false), [lit, setLit] = useState(false);
  if (!wall && (!home || inGame !== null || atReport)) setWall(true);
  const [review, setReview] = useState(false); // a finished game reopened to see how it went: nothing is filed again
  const [held, setHeld] = useState(false); // on the way to the reveal and during it, so the sheet gives nothing away
  const [how, setHow] = useState<How>('play');
  const [preview, setPreview] = useState<Preview | null>(null); // a day nobody played, for looking at the reveal and the Report
  const [fits, setFits] = useState<Partial<Record<TaskId, Fit>>>({});
  const vpRef = useRef<HTMLDivElement>(null), worldRef = useRef<HTMLDivElement>(null), vigRef = useRef<HTMLDivElement>(null), threadRef = useRef<SVGSVGElement>(null);
  const cam = useRef<Camera | null>(null);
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
    const d = real && asked >= RUN_START && asked < today ? asked : today, r = loadRunDay(d);
    setDate(d);
    setRun(r);
    if (d !== today && r.score !== undefined && !q.has('reveal') && !q.has('report')) land();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const done = (k: number) => !!run.results[order[k]!];
  const finished = run.score !== undefined || order.every((id) => run.results[id]); // a filed day stays filed, whatever games the run has now
  const nextIdx = finished ? -1 : order.findIndex((id) => !run.results[id]);
  const score = run.score ?? (finished ? runScore(order.map((id) => run.results[id]!.score)) : 0);

  // ---------- Camera ----------
  useLayoutEffect(() => {
    const vp = vpRef.current!;
    const c = cam.current = createCamera({ vp, world: worldRef.current!, vig: vigRef.current!, frame: FRAME, cork: CORK, item: (i) => itemRect(order[i]!), hero: heroRect });
    c.set('board');
    const onResize = () => c.refit();
    addEventListener('resize', onResize);

    // A phone held upright: drag the board sideways along the plate, a flick carries on and slows. A drag is never a tap.
    let drag: { id: number; x0: number; x: number; t: number; v: number; moved: boolean } | null = null, glide = 0, dragged = false;
    const down = (e: PointerEvent) => {
      cancelAnimationFrame(glide);
      dragged = false;
      if (e.pointerType === 'mouse' || !c.narrow()) return;
      drag = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) < DRAG_PX) return;
      drag.moved = true;
      const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = 0.8 * (dx / dt) + 0.2 * drag.v;
      drag.x = e.clientX; drag.t = e.timeStamp;
      c.pan(dx);
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, t } = drag;
      let v = e.timeStamp - t > 80 ? 0 : drag.v; // held still before letting go: no flick
      drag = null;
      dragged = moved;
      if (!moved || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let last = performance.now();
      const step = (now: number) => {
        const dt = now - last; last = now;
        if (Math.abs(v) < 0.02 || !c.pan(v * dt)) return;
        v *= Math.pow(0.94, dt / 16.7);
        glide = requestAnimationFrame(step);
      };
      glide = requestAnimationFrame(step);
    };
    const click = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } };
    vp.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    vp.addEventListener('click', click, true);
    return () => {
      removeEventListener('resize', onResize);
      vp.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      vp.removeEventListener('click', click, true); cancelAnimationFrame(glide);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // A skinned game fills the space it has: its natural size (laid out at SKIN_W, unzoomed) against the wrap's.
  const skinned = playing !== null && SKINNED.has(order[playing]!);
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!skinned || !el || phone) { setZoom(1); return; }
    const wrap = el.parentElement!;
    const fit = () => {
      const h = el.scrollHeight, aw = wrap.clientWidth, ah = wrap.clientHeight;
      if (h > 0) setZoom(Math.min(MAX_ZOOM, aw / SKIN_W, ah / h));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el); ro.observe(wrap);
    fit();
    return () => ro.disconnect();
  }, [skinned, playing, phone]);

  // The string: walked up to the games done (and the one being played); the last leg once the report is filed.
  const segs = useCallback(() => [...(threadRef.current?.querySelectorAll<SVGPathElement>('.walk') ?? [])], []);
  useEffect(() => {
    segs().forEach((s, k) => { s.style.strokeDashoffset = (k < order.length ? done(k) || inGame === k : atReport || finished) ? '0' : '1'; });
  }); // every render: cheap, and keeps the string honest

  // ---------- Hover fit (hub rule): each game grows up to 1.45 without covering another game, the clipboard or the stopwatch ----------
  // Measured again as each piece's art loads: before it has loaded a sheet is 0 px tall, and so would its hit box be.
  useLayoutEffect(() => {
    if (!wall) return;
    const world = worldRef.current!;
    const measure = () => {
      const ext = order.map((id) => {
        const el = world.querySelector<HTMLElement>(`.item[data-id="${id}"]`)!;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        el.querySelectorAll<HTMLElement>('.gp').forEach((g) => { x0 = Math.min(x0, g.offsetLeft); y0 = Math.min(y0, g.offsetTop); x1 = Math.max(x1, g.offsetLeft + g.offsetWidth); y1 = Math.max(y1, g.offsetTop + g.offsetHeight); });
        return { el, local: [x0, y0, x1 - x0, y1 - y0] as [number, number, number, number], box: [el.offsetLeft + x0, el.offsetTop + y0, el.offsetLeft + x1, el.offsetTop + y1] as [number, number, number, number] };
      });
      const [hl, ht, hw, hh] = heroRect();
      const boxes: number[][] = [...ext.map((e) => e.box), [hl, ht, hl + hw, ht + hh], [STOPWATCH[0] / 100 * W, STOPWATCH[1] / 100 * H, STOPWATCH[2] / 100 * W, STOPWATCH[3] / 100 * H]];
      const ins = 0.006 * W, gap = 0.005 * W, F = [CORK.x0 / 100 * W + ins, CORK.y0 / 100 * H + ins, CORK.x1 / 100 * W - ins, CORK.y1 / 100 * H - ins];
      const hits = (a: number[], b: number[]) => a[0]! < b[2]! + gap && b[0]! < a[2]! + gap && a[1]! < b[3]! + gap && b[1]! < a[3]! + gap;
      const cands: [number, number][] = [];
      for (const dx of [0, -0.5, 0.5, -1, 1, -2, 2]) for (const dy of [0, -0.5, 0.5, -1, 1, -2, 2]) cands.push([dx, dy]);
      cands.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      const out: Partial<Record<TaskId, Fit>> = {};
      ext.forEach(({ el, local, box }, i) => {
        const [x0, y0, x1, y1] = box, w = x1 - x0, hgt = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        const ox = el.offsetLeft + el.offsetWidth / 2, oy = el.offsetTop;
        let best: { sc: number; L: number; T: number } | null = null;
        for (let sc = 1.45; sc >= 1 && !best; sc -= 0.01) {
          const sw = w * sc, sh = hgt * sc;
          for (const [dx, dy] of cands) {
            let L = cx - sw / 2 + (dx * (sw - w)) / 2, T = cy - sh / 2 + (dy * (sh - hgt)) / 2;
            L = Math.min(Math.max(L, F[0]!), F[2]! - sw); T = Math.min(Math.max(T, F[1]!), F[3]! - sh);
            const r = [L, T, L + sw, T + sh];
            if (r[0]! < F[0]! - 1 || r[2]! > F[2]! + 1 || r[1]! < F[1]! - 1 || r[3]! > F[3]! + 1) continue;
            if (boxes.some((b, k) => k !== i && hits(r, b))) continue;
            best = { sc, L, T }; break;
          }
        }
        const b = best ?? { sc: 1, L: x0, T: y0 };
        out[order[i]!] = { hit: local, hs: b.sc, hx: b.L - (ox + (x0 - ox) * b.sc), hy: b.T - (oy + (y0 - oy) * b.sc) };
      });
      setFits(out);
    };
    measure();
    let raf = 0;
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    const waiting = [...world.querySelectorAll<HTMLImageElement>('.item img')].filter((img) => !img.complete);
    waiting.forEach((img) => img.addEventListener('load', again));
    return () => { cancelAnimationFrame(raf); waiting.forEach((img) => img.removeEventListener('load', again)); };
  }, [wall]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- The run ----------
  async function enter(i: number, again = false) {
    if (busy.current || !cam.current) return;
    busy.current = true;
    setAtReport(false);
    setReview(again);
    if (home) { // from the room: into its magnet, the game already in place behind it
      cam.current.set(i);
      setInGame(i);
      await room.current!.leave(i, () => { setHome(false); setPlaying(i); });
      busy.current = false;
      return;
    }
    setInGame(i);
    const seg = segs()[i];
    await cam.current.fly(i, !again && seg && seg.style.strokeDashoffset !== '0' ? [seg] : []);
    busy.current = false;
    setPlaying(i);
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
      setRun(next); setLeaving(false); setPlaying(null);
      if (!last) void enter(i + 1);
      else void report();
    }, LEAVE_MS);
  }

  /** To the reveal, then the Report. */
  async function report() {
    if (!cam.current) return;
    busy.current = true;
    setWall(true);
    if (home) await room.current!.leave('goal', () => setHome(false));
    setInGame(null);
    setHeld(true);
    setHow('play');
    await cam.current.fly('report', segs().slice(order.length, order.length + 1));
    busy.current = false;
    setAtReport(true);
  }

  /** The Report of a day already filed, straight there. */
  function land() {
    cam.current?.set('report');
    setHome(false); setHow('land'); setHeld(true); setAtReport(true);
  }
  /** The filed report again, from the room: no reveal this time. */
  async function openReport() {
    if (busy.current || !cam.current) return;
    busy.current = true;
    setPreview(null);
    cam.current.set('report');
    setWall(true); setHow('open'); setHeld(true);
    await room.current!.leave('goal', () => { setHome(false); setAtReport(true); });
    busy.current = false;
  }

  /** Back to the room, out of the drawing (or the goal) you went in by; what is behind clears once it is covered. */
  async function toRoom() {
    if (busy.current || !cam.current) return;
    busy.current = true;
    await room.current!.arrive(inGame ?? 'goal');
    setHome(true);
    setPlaying(null); setInGame(null); setAtReport(false); setHeld(false); setReview(false);
    cam.current.set('board');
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
      if (key === 'reveal') window.setTimeout(() => void report(), 400); else land();
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Render ----------
  const { segs: paths, pins } = threadPaths(order);
  const [hl, ht, hw, hh] = heroRect();
  const day = date ? dayNumber(date) : 0;
  const today = localDate(), past = date !== null && date !== today;
  const labelOf = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  const label = date ? labelOf(date) : '';
  const runs = allRuns(), streak = date ? streakOf(streakDates(runs), today).current : 0;
  const best = Object.values(runs).reduce<number | null>((m, r) => (r.score === undefined ? m : Math.max(m ?? 0, r.score)), null);
  const cur = playing !== null ? list[playing]! : inGame !== null ? list[inGame]! : null;
  const Task = playing !== null ? tasks[order[playing]!]! : null;
  // What the reveal and the Report are of: this day, or a sample.
  const of = preview ?? (date && finished ? { date, run, runs: allRuns(), kept: { ...run.items, ...kept(date) } } : null);
  const filed = of ? list.filter((t) => of.run.results[t.id]) : [];
  const after = playing !== null ? list[playing + 1] : undefined;

  return (
    <div className={`jy ${inGame !== null ? 'is-ingame' : ''} ${playing !== null ? 'is-playing' : ''} ${skinned ? 'is-skin' : ''} ${home ? 'is-home' : ''}`}>
      <div className="jy-vp" ref={vpRef} inert={home}>
        <div className={`jy-scene ${lit ? 'is-lit' : ''}`} ref={worldRef} style={{ width: W, height: H }}>
          {wall ? <>
          <img className="jy-plate" src={`${A}plate.webp`} alt="" draggable={false} onLoad={() => setLit(true)} />
          <div className="jy-cork" style={{ left: `${CORK.x0}%`, top: `${CORK.y0}%`, width: `${CORK.x1 - CORK.x0}%`, height: `${CORK.y1 - CORK.y0}%`, backgroundImage: `url(${A}cork-detail.webp)` }} />
          <svg className="jy-thread" ref={threadRef} viewBox={`0 0 ${W} ${H}`} aria-hidden>
            {paths.map((d, k) => <path key={k} className="walk" pathLength={1} d={d} />)}
            {pins.map(([x, y], k) => <circle key={k} className="pinhead" cx={x} cy={y} r={4.5} />)}
          </svg>
          <div className="jy-items">
            {/* Keepsakes pinned in the cork's gaps: set dressing, not games (no hover, no click). */}
            {KEEPS.map(([n, x, y, w, aspect, tilt, pin]) => (
              <div key={n} className="jy-keep" aria-hidden style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${(w * W) / aspect / H}%`, '--r': `${tilt}deg` } as CSSProperties}>
                <img src={`${A}keep-${n}.webp`} alt="" draggable={false} />
                {pin ? <img className="pin" src={`${A}pin-head.webp`} alt="" draggable={false} style={{ width: `${90 / w}%` }} /> : null}
              </div>
            ))}
            {list.map((t, i) => {
              const [x, y, w] = ITEMS[t.id].box, f = fits[t.id], r = run.results[t.id];
              const cls = ['item', SKINNED.has(t.id) ? 'skinned' : '', done(i) ? 'done' : '', i === nextIdx && inGame === null && !atReport ? 'next' : '', inGame === i ? 'flat' : ''].join(' ');
              const st = { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${(w * W) / ITEMS[t.id].aspect / H}%`, '--r': `${ITEMS[t.id].tilt}deg`,
                ...(f ? { '--hs': f.hs.toFixed(3), '--hx': `${f.hx.toFixed(1)}px`, '--hy': `${f.hy.toFixed(1)}px` } : {}) } as CSSProperties;
              return (
                <div key={t.id} className={cls} data-id={t.id} style={st} onClick={() => { if (inGame !== null) return; if (i === nextIdx) void enter(i); else if (done(i)) void enter(i, true); }}
                  role={i === nextIdx || done(i) ? 'button' : undefined} aria-label={i === nextIdx ? `Play ${t.name}` : done(i) ? `See how ${t.name} went` : undefined}>
                  {f ? <div className="hit" style={{ left: f.hit[0], top: f.hit[1], width: f.hit[2], height: f.hit[3] }} /> : null}
                  <div className="pieces" dangerouslySetInnerHTML={PIECE_HTML[t.id]} />
                  {r && f ? <span className="res" style={{ left: f.hit[0] + f.hit[2], top: f.hit[1] + f.hit[3] }}>{MARK_WORD[markOf(r.score)]} · {Math.round(r.score)}<small>/100</small></span> : null}
                </div>
              );
            })}
            <Watch />
            {/* The bobblehead on the cabinet: its head (cut from the plate, the wall filled behind it) nods on a spring. */}
            <div className="jy-bob" aria-hidden>
              <img className="wall" src={`${A}bobble-wall.webp`} alt="" draggable={false} />
              <img className="head" src={`${A}bobble-head.webp`} alt="" draggable={false} />
              <span className="hit" />
            </div>
            {/* Steam off the mug, drawn like the plate: pale wisps with a faint outline, rising in turn. */}
            <svg className="jy-steam" viewBox="0 0 30 60" aria-hidden>
              {['M15 58c-5-7 5-11 0-18s5-11 0-18', 'M8 58c-4-6 4-9 0-15s4-9 0-14', 'M22 58c-4-6 4-9 0-15s4-9 0-14'].map((d, i) => (
                <g key={i}><path className="o" d={d} /><path className="w" d={d} /></g>
              ))}
            </svg>
            {/* The sky through the window: clouds drift across behind the blind cords and the treeline (sky-mask.png). */}
            <div className="jy-sky" aria-hidden>
              {CLOUDS.map(([n, w, y, s, d], i) => (
                <div key={i} className="c" style={{ '--x': `${d}%`, animationDuration: `${s}s`, animationDelay: `${-(d + 50) / 150 * s}s` } as CSSProperties}>
                  <img src={`${A}cloud-${n}.webp`} alt="" draggable={false} style={{ width: `${w}%`, top: `${y}%` }} />
                </div>
              ))}
            </div>
            <div className={`hero ${finished ? 'is-filed' : ''}`} style={{ left: hl, top: ht, width: hw, height: hh }} {...(finished ? { role: 'button', 'aria-label': 'Open the report', onClick: openReport } : {})}>
              <Clipboard date={label} day={day} doneCount={order.filter((id) => run.results[id]).length} total={order.length} streak={streak}
                finished={finished} score={score} held={held} soft={how === 'open'} past={past} onStart={() => nextIdx >= 0 && void enter(nextIdx)} />
            </div>
          </div>
          </> : null}
        </div>
      </div>
      <div className="jy-vig" ref={vigRef} />
      {wall ? <JourneyDefs /> : null}
      <Reveal open={atReport && of !== null} how={how} title={of ? `${labelOf(of.date)} · #${dayNumber(of.date)}` : ''} games={filed.map((t) => ({ name: t.name, mark: of!.run.results[t.id]!.score }))}
        from={() => worldRef.current?.querySelector('.hero')?.getBoundingClientRect()}>
        {of ? <Report key={of.date} {...of} games={filed} today={preview ? preview.date : today} /> : null}
      </Reveal>
      {/* The window's light, over the cards and the chalk alike (skins.css). */}
      <div className="jy-light" aria-hidden />
      {wall ? <div className="jy-grain" style={{ backgroundImage: `url(${A}cork-detail.webp)` }} aria-hidden /> : null}

      <header className="jy-bar" inert={home}>
        <a className="jy-wm H" href="/" aria-label="FootballScouted"><Wordmark /></a>
        {cur ? (
          <div className="jy-note" key={cur.id} aria-live="polite">
            <span className="jy-eb">{list.indexOf(cur) + 1} of {list.length} · {cur.name}</span>
            <span className="jy-rule">{cur.rule}</span>
          </div>
        ) : null}
        <nav>
          {inGame !== null || atReport ? <button type="button" className="jy-board" onClick={() => void toRoom()}>Back</button> : <a className="jy-board" href="/games">All games</a>}
        </nav>
      </header>

      {Task && playing !== null && date ? (
        <div className="jy-panel-wrap">
          <section ref={panelRef} className={`jy-panel run ${skinned ? `jy-panel--skin jy-skin-${order[playing]}` : ''} ${leaving ? 'is-leaving' : ''}`} key={order[playing]}
            style={skinned ? ({ ...(phone ? {} : { width: SKIN_W, zoom, '--z': zoom }), '--jy-half': XI_LINES_URL } as CSSProperties) : undefined}>
            {skinned ? null : <img className="jy-panel__pin" src={`${A}pin-head.webp`} alt="" />}
            <Task date={date} def={list[playing]!} next={review ? 'Back' : after ? `Next: ${after.name}` : 'File the report'}
              onDone={(res) => (review ? void toRoom() : file(playing, list[playing]!, res))} />
          </section>
        </div>
      ) : null}

      <Room ref={room} list={list} date={date} next={nextIdx} hidden={!home} stats={{ streak, best: best === null ? null : money(reportValue(best)) }} value={finished ? money(reportValue(score)) : null}
        scores={Object.fromEntries(Object.entries(run.results).map(([id, x]) => [id, x.score]))}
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
