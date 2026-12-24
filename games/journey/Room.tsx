'use client';
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from 'react';
import Wordmark from '../../components/Wordmark';
import { localDate, secondsToNextDaily } from '../../src/lib/daily';
import { markOf, MARK_WORD } from '../../src/lib/run/score';
import type { RunTaskDef, TaskId } from '../../src/lib/run/tasks';
import { Bobblehead } from './Bobblehead';
import { Archive, type ArchiveDay } from './Archive';
import { ART, BINDERS, binderDays, clock, fitRoom, ICON, route, type RoomFit } from './room-layout';
import { IdCard, IdStory, useName } from './IdCard';
import { KitShirt, ShirtStory, useShirt } from './RoomShirt';
import { Magnets, Radio, Steam } from './RoomShelf';

/**
 * The room: the home page. A generated picture carries the room, its objects and the light; this lays the live things
 * over it at the places in room-layout.ts: the day in chalk on the board (six drawings, one pass to the next, a shot
 * into the goal), the clock, the shirt, the bobblehead, the record, the words painted on the wood.
 *
 * It sits in front of the games and knows nothing about them. `leave` leans into the board at a drawing (or the goal)
 * until the board fills the window, and dissolves into the game's own board; `arrive` is the same flight backwards.
 */
export type RoomSpot = number | 'goal';
export interface RoomHandle {
  /** `onCover` runs once the board fills the window: put what is behind in place then. */
  leave(to: RoomSpot, onCover?: () => void): Promise<void>;
  arrive(from: RoomSpot): Promise<void>;
}

const A = '/journey/room/';
const FLY_MS = 760, CALM_MS = 200;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The LCD's digits: seven segments each, the unlit ones faintly there. */
const LIT: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const SEG: Record<string, string> = {
  a: '2,0 12,0 10,3 4,3', b: '13,1 13,11.4 10,10 10,4', c: '13,12.6 13,23 10,20 10,14', d: '4,21 10,21 12,24 2,24',
  e: '1,12.6 4,14 4,20 1,23', f: '1,1 4,4 4,10 1,11.4', g: '3,10.6 11,10.6 12,12 11,13.4 3,13.4 2,12',
};
/** Six digits and two colons: where each character starts, and the whole width. */
const LCD_X = [0, 16, 32, 39, 55, 71, 78, 94], LCD_W = 108;

function Lcd() {
  const [left, setLeft] = useState(secondsToNextDaily);
  useEffect(() => {
    const t = window.setInterval(() => setLeft(secondsToNextDaily()), 1000);
    return () => clearInterval(t);
  }, []);
  const text = clock(left);
  return (
    <svg viewBox={`0 0 ${LCD_W} 24`} role="img" aria-label={`Next run in ${text.slice(0, 2)} hours ${text.slice(3, 5)} minutes`}>
      {[...text].map((c, i) => (c === ':'
        ? <g key={i} transform={`translate(${LCD_X[i]})`}><rect x="1" y="6" width="3" height="3" /><rect x="1" y="15" width="3" height="3" /></g>
        : <g key={i} transform={`translate(${LCD_X[i]})`}>{Object.entries(SEG).map(([k, p]) => <polygon key={k} points={p} opacity={LIT[c]!.includes(k) ? 1 : 0.07} />)}</g>))}
    </svg>
  );
}

/** The goal in chalk, its net left clear in the middle for what the day is worth. */
function Goal() {
  return (
    <svg className="rm-net" viewBox="0 0 270 150" preserveAspectRatio="none" aria-hidden>
      <defs><radialGradient id="rm-net-m" cx="50%" cy="54%" r="50%"><stop offset=".5" stopColor="#000" /><stop offset=".82" stopColor="#fff" /></radialGradient>
        <mask id="rm-net-k" maskUnits="userSpaceOnUse" x="0" y="0" width="270" height="150"><rect width="270" height="150" fill="url(#rm-net-m)" /></mask></defs>
      <g className="net" mask="url(#rm-net-k)">
        <path d="M14 14 L33 33 L31 126 L10 140 M256 14 L237 33 L240 126 L260 140 M33 33 Q136 38 237 33 M31 126 Q135 121 240 126" />
        <path d="M58 14 L62 36 L60 125 M86 12 L89 37 L88 124 M113 13 L115 38 L114 123 M140 12 L141 38 L141 123 M167 13 L166 37 L168 124 M194 12 L191 36 L194 125 M219 13 L215 35 L218 125" />
        <path d="M12 46 L32 56 Q136 61 238 56 L258 45 M11 77 L32 80 Q136 84 239 79 L259 76 M10 108 L31 103 Q136 105 240 103 L260 107" />
      </g>
      <path className="post" d="M9 144 C11 100 7 52 11 10 C92 7 176 12 259 9 C262 54 257 98 261 143" />
      <path className="line" d="M-14 146 C40 143 96 148 150 145 S250 147 286 144" />
    </svg>
  );
}

/** A loop drawn round the next game in one go, overshooting where it began. */
const RING = 'M146 9 C92 -5 18 16 8 74 C0 128 56 157 112 153 C168 149 199 116 193 72 C187 28 132 3 78 14 C62 17 48 24 38 32';

export interface RoomRecord { streak: number; best: string | null }
/** A binder: one of the seven days before this one. `says` is what the run was worth, or what there is to do; `r` its score, once filed. */
export interface RoomDay { date: string; day: string; says: string; r?: number }

/** Chalk marks bursting off the goal once the day has its price. */
const BURST: [d: string, colour: string][] = [
  ['M30 -12 L22 -30', '#FF8A80'], ['M72 -12 L68 -31', '#FFD45E'], ['M114 -11 L113 -29', '#8FE6A4'], ['M156 -11 L158 -30', '#6FC3FF'], ['M198 -12 L203 -31', '#C79BFF'], ['M240 -12 L249 -29', '#FF8A80'],
  ['M-12 26 L-30 18', '#6FC3FF'], ['M-13 66 L-33 63', '#C79BFF'], ['M-13 106 L-32 109', '#FFD45E'], ['M283 26 L299 18', '#FFD45E'], ['M284 66 L302 63', '#8FE6A4'], ['M284 106 L302 109', '#6FC3FF'],
];
/** What the day is worth, in block letters across the net. */
function Price({ says, w }: { says: string; w: number }) {
  return <b className="rm-price" style={{ fontSize: `calc(${Math.min(w * 0.255, (w * 0.98) / (says.length * 0.69)).toFixed(1)} * var(--u))` }}>{says}</b>;
}

export default function Room({ ref, list, scores, date, next, value, hidden, onPlay, onReport, stats, week, days }: {
  ref: Ref<RoomHandle>;
  list: RunTaskDef[];
  scores: Partial<Record<TaskId, number>>;
  date: string | null;
  /** The next game's index; -1 once the run is filed. */
  next: number;
  /** What the run was worth, once it is filed: it goes in the goal. */
  value: string | null;
  /** A game or the report is up: the room is out of the tab order. */
  hidden: boolean;
  onPlay: (i: number) => void;
  onReport: () => void;
  /** What your card says: the days in a row, and the best report. */
  stats: RoomRecord;
  /** The binders, oldest first. */
  week: RoomDay[];
  /** Every day there has been, for the archive. */
  days: Record<string, ArchiveDay>;
}) {
  const root = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<RoomFit>(() => fitRoom(innerWidth, innerHeight));
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  /** The board is wiped and the archive chalked on it. */
  const [archive, setArchive] = useState(false);
  const [held, setHeld] = useState(false); // the stopwatch, tapped to be read
  const [story, setStory] = useState<DOMRect | 'menu' | null>(null);
  const [card, setCard] = useState<DOMRect | 'menu' | null>(null), [name, setName] = useName(); // your card, in the hand
  const [nudge, setNudge] = useState(0);
  /** Legs of the route walked so far. Counted while the room is in view, so a game just finished has its pass drawn in front of you. */
  const [walked, setWalked] = useState(0);
  const shirt = useShirt(date);
  const now = useRef(fit);
  now.current = fit;
  const flying = useRef(false);
  // Gone without a flight (a filed day opened straight on its Report): out of the way at once.
  useLayoutEffect(() => { if (hidden && !flying.current) root.current!.style.visibility = 'hidden'; }, [hidden]);

  useLayoutEffect(() => {
    const el = root.current!;
    const on = () => setFit(fitRoom(el.clientWidth, el.clientHeight));
    const ro = new ResizeObserver(on);
    ro.observe(el);
    on();
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (hidden) { setMenu(false); setStory(null); setCard(null); setArchive(false); setHeld(false); } }, [hidden]);
  useEffect(() => { if (fit.mode === 'room') setMenu(false); }, [fit.mode]);

  useImperativeHandle(ref, () => {
    /** At rest, and leaning in: close enough that the board fills the window, centred on the drawing as nearly as the frame allows. */
    const frames = (spot: RoomSpot) => {
      const f = now.current, a = ART[f.art], el = root.current!, u = f.u, W = el.clientWidth, H = el.clientHeight;
      const [gx, gy, gw, gh] = a.goal, [mx, my] = spot === 'goal' ? [gx + gw / 2, gy + gh / 2] : a.mags[spot]!, [bx, by, bw, bh] = a.board;
      const k = Math.max(a.wide ? 3.2 : 2.6, (W / (bw * u)) * 1.12, (H / (bh * u)) * 1.12), cx = mx * u, cy = my * u;
      const inside = (c: number, from: number, size: number, win: number) => Math.min(Math.max(c, from * u + win / 2 / k), (from + size) * u - win / 2 / k);
      const vx = inside(cx, bx, bw, W), vy = inside(cy, by, bh, H);
      return { origin: '0 0', near: `translate(${W / 2 - f.x - vx * k}px, ${H / 2 - f.y - vy * k}px) scale(${k})` };
    };
    let live: Animation[] = [];
    const play = async (spot: RoomSpot, out: boolean, onCover?: () => void) => {
      const el = root.current!, w = world.current!, calm = reduced(), ms = calm ? CALM_MS : FLY_MS;
      live.forEach((x) => x.cancel());
      flying.current = true;
      el.style.visibility = 'visible';
      const { origin, near } = frames(spot), dir: PlaybackDirection = out ? 'normal' : 'reverse';
      w.style.transformOrigin = origin;
      const opts: KeyframeAnimationOptions = { duration: ms, fill: 'both', direction: dir };
      const mine = live = [
        el.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], opts),
        ...(calm ? [] : [...el.querySelectorAll('.rm-bar, .rm-foot')].map((x) => x.animate([{ opacity: 1 }, { opacity: 0, offset: 0.24 }, { opacity: 0 }], opts))),
        ...(calm ? [] : [w.animate([{ transform: 'none', easing: 'cubic-bezier(.6,0,.75,.35)' }, { transform: near, offset: 0.74 }, { transform: near }], opts)]),
      ];
      const cover = window.setTimeout(() => onCover?.(), calm ? 0 : ms * 0.7);
      await Promise.all(mine.map((x) => x.finished)).catch(() => {});
      if (live !== mine) { clearTimeout(cover); return; } // a newer flight took over
      if (out) el.style.visibility = 'hidden';
      mine.forEach((x) => x.cancel());
      live = []; flying.current = false;
    };
    return { leave: (to, onCover) => play(to, true, onCover), arrive: (from) => play(from, false) };
  }, []);

  const a = ART[fit.art], u = fit.u, px = (v: number) => `${v * u}px`;
  const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: px(x), top: px(y), width: px(w), height: px(h) });
  const at = ([x, y, w, h]: [number, number, number, number]) => box(x - a.board[0], y - a.board[1], w, h); // on the board
  const inside = (p: [number, number, number, number], [x, y, w, h]: [number, number, number, number]) => box(x - p[0], y - p[1], w, h);
  const lab = ([x, y, size]: [number, number, number]): CSSProperties => ({ left: px(x), top: px(y), fontSize: `max(${px(size)}, 11.5px)` });
  const shelf = fit.mode === 'room', shirtUp = shelf || a.wide, filed = value !== null, started = list.some((t) => scores[t.id] !== undefined);
  const legs = useMemo(() => route(a, list.length), [a, list.length]), done = filed ? list.length : Math.max(0, next);
  useEffect(() => {
    if (hidden || !ready || !date) return;
    const t = window.setTimeout(() => setWalked(done), 260);
    return () => clearTimeout(t);
  }, [hidden, ready, date, done]);
  const [picX, picY, picW, picH] = a.pic, aside = a.wide ? 0 : Math.min(80, Math.max(0, fit.x / u + a.span[0]) * 0.5); // a tablet: he stands a little further out
  const pic = { className: 'rm-pic', alt: '', draggable: false, sizes: `${Math.ceil(picW * u)}px`, srcSet: a.widths.map((w) => `${a.src}-${w}.webp ${w}w`).join(', '), src: `${a.src}-${a.widths[1]}.webp` };
  const openShirt = (from: DOMRect | 'menu') => { setMenu(false); setStory(from); };

  return (
    <div ref={root} className={`rm rm--${a.wide ? 'desk' : 'phone'} rm--${fit.mode} ${ready ? 'is-ready' : ''}`} inert={hidden} onKeyDown={(e) => { if (e.key === 'Escape') setArchive(false); }}
      style={{ '--u': `${u}px`, '--head': `${fit.head}px`, '--foot': `${fit.foot}px` } as CSSProperties}>
      <div className="rm-world" ref={world} style={{ left: fit.x, top: fit.y }}>
        {/* A window wider than the picture: it lies turned over against each of its own edges, so the wall runs on. */}
        {fit.x + picX * u > 0.5 ? [-1, 1].map((k) => <img key={fit.art + k} {...pic} className="rm-pic is-over" style={box(picX + k * (picW - 0.8), picY, picW, picH)} />) : null}
        <img key={fit.art} {...pic} style={box(picX, picY, picW, picH)} onLoad={() => setReady(true)} />

        {/* The day, in chalk. */}
        <div className="rm-chalk" style={{ ...box(...a.board), '--light': `url(${A}${a.light}.webp)`, '--name': px(a.name) } as CSSProperties}>
          <div className={`rm-day ${archive ? 'is-wiped' : ''}`} inert={archive}>
          <svg className="rm-route" aria-hidden width="100%" height="100%">
            <defs>
              <filter id="rm-rough" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="4" result="w" />
                <feDisplacementMap in="SourceGraphic" in2="w" scale={a.wide ? 3 : 2.2} xChannelSelector="R" yChannelSelector="G" result="d" />
                <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9" result="n" />
                <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.4" result="g" />
                <feComposite in="d" in2="g" operator="in" />
              </filter>
            </defs>
            <g transform={`scale(${u}) translate(${-a.board[0]} ${-a.board[1]})`} strokeWidth={a.wide ? 5 : 6}>
              {legs.map((l, i) => (
                <g key={i} className={i < walked ? 'is-walked' : ''} style={{ '--i': i } as CSSProperties}>
                  <path className="to" d={l.line} /><path className="to is-head" d={l.head} />
                  <path className="on" pathLength={1} d={l.line} /><path className="on is-head" pathLength={1} d={l.head} />
                </g>
              ))}
            </g>
          </svg>

          {/* The goal: what the day was worth goes in it. */}
          {filed ? <button type="button" className="rm-goal" style={at(a.goal)} onClick={onReport} aria-label={`Worth ${value} today. Open the report`}><Goal /><svg className="rm-burst" viewBox="-40 -40 350 210" preserveAspectRatio="none" aria-hidden>{BURST.map(([d, c], i) => <path key={d} pathLength={1} d={d} stroke={c} style={{ '--i': i } as CSSProperties} />)}</svg><Price says={value} w={a.goal[2]} /></button>
            : <div className="rm-goal" style={at(a.goal)} aria-hidden><Goal /><Price says="£?" w={a.goal[2]} /></div>}

          {list.map((t, i) => {
            const isNext = i === next, [w, h] = a.s, [x, y] = a.mags[i]!, score = scores[t.id], over = score !== undefined;
            const cls = `rm-mag is-${t.id} ${isNext ? 'is-next' : ''} ${over ? 'is-done' : ''} ${i === list.length - 1 ? 'is-last' : ''}`, st = { ...at([x - w / 2, y - h / 2, w, h]), '--i': i } as CSSProperties;
            const face = (
              <>
                <img src={`${A}chalk-${ICON[t.id]}.webp`} alt="" draggable={false} />
                <span className="rm-name">{t.name}</span>
                {over ? <b className="rm-score"><svg viewBox="0 0 18 18" aria-hidden><path d="M2 10l5 5L17 2" /></svg>{Math.round(score)}</b> : null}
              </>
            );
            if (!isNext && !over) return <div key={t.id} className={cls} style={st} role="img" aria-label={`${t.name}, still to come`} onClick={() => setNudge((v) => v + 1)}>{face}</div>;
            return (
              <button key={t.id} type="button" className={cls} style={st} onClick={() => onPlay(i)}
                aria-label={over ? `${t.name}: ${Math.round(score)} out of 100, ${MARK_WORD[markOf(score)].toLowerCase()}. See how it went` : `Play ${t.name}`}>
                {isNext ? <svg key={nudge} className="ring" viewBox="0 0 200 160" preserveAspectRatio="none" aria-hidden><path pathLength={1} d={RING} /></svg> : null}
                {face}
              </button>
            );
          })}
          </div>
          {archive && date ? <Archive days={days} date={date} wide={a.wide} onToday={() => setArchive(false)} /> : null}
        </div>

        <button type="button" className={`rm-watch ${held ? 'is-held' : ''}`} style={box(a.watch[0] - a.watch[2] * 0.4357, a.watch[1] - a.watch[2] * 0.045, a.watch[2], a.watch[2] * 1.3573)}
          onClick={() => setHeld((v) => !v)} onBlur={() => setHeld(false)} aria-label="Time to the next run">
          <img src={`${A}watch.webp`} alt="" draggable={false} /><span className="rm-lcd">{hidden ? null : <Lcd />}</span>
        </button>

        {shirtUp && shirt ? (
          <button type="button" className={`rm-shirt ${story && story !== 'menu' ? 'is-up' : ''}`} style={box(a.shirt[0], a.shirt[1], a.shirt[2], a.shirt[2])}
            onClick={(e) => openShirt(e.currentTarget.getBoundingClientRect())} aria-label={`Shirt of the day: ${shirt.name}`}><KitShirt file={shirt} breeze /></button>
        ) : null}
        {shelf ? (
          <>
            <Bobblehead style={box(a.bob[0] - aside, a.bob[1] - (a.bob[2] * 1024) / 411, a.bob[2], (a.bob[2] * 1024) / 411)} idle={!hidden} />
            {a.pad ? <Pad style={{ ...box(...a.pad), fontSize: `max(${px(25)}, 11px)` }} stats={stats} onOpen={() => setCard('menu')} /> : null}
            {a.card && date ? <IdCard style={{ ...box(...a.card), '--id': px(a.card[2]) } as CSSProperties} up={!!card && card !== 'menu'} onOpen={setCard} {...{ date, stats, week, name }} /> : null}
            {a.shelf && date ? (
              <>
                <Radio idle={!hidden} style={box(...a.shelf.radio)} dial={inside(a.shelf.radio, a.shelf.dial)} knobs={a.shelf.knobs.map(([x, y]) => inside(a.shelf!.radio, [x - 22, y - 22, 44, 44])) as [CSSProperties, CSSProperties]} />
                <Steam style={box(a.shelf.tea[0] - 45, a.shelf.tea[1] - 142, 90, 144)} />
                <Magnets style={box(...a.shelf.pitch)} size={px(21)} date={date} />
              </>
            ) : null}
            {/* A binder a day, each its own slice of the picture so it can lift. On a phone they are too thin to tap one by one: the row opens the archive. */}
            {a.wide ? BINDERS.map((cut, i) => {
              const d = week[i - 7 + week.length], st = { ...box(...a.binders), '--cut': `polygon(${cut.map(([x, y]) => `${px(x)} ${px(y)}`).join(',')})` } as CSSProperties;
              const [x0, x1] = [Math.min(...cut.map((c) => c[0])), Math.max(...cut.map((c) => c[0]))];
              const face = (
                <>
                  <span className="rm-spine" style={{ backgroundSize: `${px(a.binders[2])} ${px(a.binders[3])}` }} />
                  {date ? <span className="rm-lab is-ink" aria-hidden style={lab([a.days[0][i]! - a.binders[0], a.days[1] - a.binders[1], a.days[2]])}>{binderDays(date)[i]}</span> : null}
                </>
              );
              if (!d) return <span key={i} className="rm-binder" style={st}>{face}</span>;
              return (
                <a key={i} className="rm-binder" href={`?date=${d.date}`} aria-label={`${d.day}: ${d.says}`} style={st}>
                  <span className="slot" aria-hidden style={{ left: px((x0 + x1) / 2) }}><span className="slip"><i>{d.day.slice(4)}</i><b>{d.says}</b></span></span>
                  {face}
                </a>
              );
            }) : <button type="button" className="rm-binders" style={box(...a.binders)} aria-label="Archive" onClick={() => setArchive(true)} />}
            <button type="button" className="rm-more" style={{ left: px(a.more[0]), top: px(a.more[1]), width: `max(${px(a.more[2])}, 44px)`, '--w': px(a.more[2]) } as CSSProperties} aria-label="All past days" aria-expanded={archive} onClick={() => setArchive((v) => !v)}>
              <svg viewBox="0 0 60 44" aria-hidden><path d="M4 23 C18 20 34 21 52 22 M36 6 C42 13 48 18 55 22 C48 27 42 32 37 39" /></svg>
            </button>
            {date && !a.wide ? binderDays(date).map((d, i) => <span key={i} className="rm-lab is-ink" aria-hidden style={lab([a.days[0][i]!, a.days[1], a.days[2]])}>{d}</span>) : null}
          </>
        ) : null}
      </div>

      <header className="rm-bar">
        <a className="rm-wm" href="/" aria-label="FootballScouted"><Wordmark /></a>
        {shelf ? <a className="rm-link" href="/games">All games</a>
          : <button type="button" className="rm-link" aria-expanded={!!menu} onClick={() => setMenu(menu ? false : true)}>Menu</button>}
      </header>

      <div className="rm-foot">
        <h1>{archive ? 'Pick a day' : filed ? <>New run<br /> at midnight</> : <>What are you<br /> worth{date && date !== localDate() ? '' : ' today'}?</>}</h1>
        <button type="button" className="rm-start" onClick={() => (archive ? setArchive(false) : filed ? onReport() : onPlay(next))}>{archive ? 'Back' : filed ? 'Report' : started ? 'Continue' : 'Start'}</button>
      </div>

      {menu ? (
        <>
          <div className="rm-shade" onClick={() => setMenu(false)} />
          <nav className="rm-menu" aria-label="Menu" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false); }}>
            {shirt && !shirtUp ? <button type="button" onClick={() => openShirt('menu')}>Shirt of the day</button> : null}
            <button type="button" onClick={() => { setMenu(false); setCard('menu'); }}>Your card</button>
            {week.length ? <button type="button" onClick={() => { setMenu(false); setArchive(true); }}>Archive</button> : null}
            <a href="/games">All games</a>
          </nav>
        </>
      ) : null}
      {story && shirt ? <ShirtStory file={shirt} shut={shirt.leads && list.some((t) => t.id === 'spoofed') && scores.spoofed === undefined && !filed} from={story === 'menu' ? null : story} onClose={() => setStory(null)} /> : null}
      {card && date ? <IdStory from={card === 'menu' ? null : card} onName={setName} onClose={() => setCard(null)} {...{ date, stats, week, name }} /> : null}
    </div>
  );
}

/** The desk pad, in biro. It opens your card. */
function Pad({ style, stats, onOpen }: { style: CSSProperties; stats: RoomRecord; onOpen: () => void }) {
  return <button type="button" className="rm-pad" style={style} onClick={onOpen}><b>Your record</b><span><i>Streak</i>{stats.streak}</span><span><i>Best</i>{stats.best ?? '–'}</span></button>;
}
