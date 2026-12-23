'use client';
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import Wordmark from '../../components/Wordmark';
import { secondsToNextDaily } from '../../src/lib/daily';
import { markOf, MARK_WORD } from '../../src/lib/run/score';
import type { RunTaskDef, TaskId } from '../../src/lib/run/tasks';
import { Bobblehead } from './Bobblehead';
import { ART, binderDays, clock, fitRoom, ICON, type RoomFit } from './room-layout';
import { KitShirt, ShirtStory, useShirt } from './RoomShirt';

/**
 * The room: the home page. A generated picture carries the room, its objects and the light; this lays the live things
 * over it (the magnets, the dotted line, the clock, the shirt, the bobblehead, the words) at the places in room-layout.ts.
 *
 * It sits in front of the games and knows nothing about them. `leave` flies into a magnet (or the goal) until it fills
 * the window and dissolves; `arrive` is the same flight backwards.
 */
export type RoomSpot = number | 'goal';
export interface RoomHandle {
  /** `onCover` runs once the magnet fills the window: put what is behind in place then. */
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

export default function Room({ ref, list, scores, date, next, value, hidden, onPlay, onReport, record, archive }: {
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
  /** Pages for the notepad and the binders. Until one exists the object is only part of the picture. */
  record?: string;
  archive?: string;
}) {
  const root = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<RoomFit>(() => fitRoom(innerWidth, innerHeight));
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [story, setStory] = useState<DOMRect | 'menu' | null>(null);
  const [nudge, setNudge] = useState(0);
  const shirt = useShirt(date);
  const now = useRef(fit);
  now.current = fit;

  useLayoutEffect(() => {
    const el = root.current!;
    const on = () => setFit(fitRoom(el.clientWidth, el.clientHeight));
    const ro = new ResizeObserver(on);
    ro.observe(el);
    on();
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (hidden) { setMenu(false); setStory(null); } }, [hidden]);
  useEffect(() => { if (fit.mode === 'room') setMenu(false); }, [fit.mode]);

  useImperativeHandle(ref, () => {
    /** The magnet at rest, and filling the window: its face covers the corners before the room starts to dissolve. */
    const frames = (spot: RoomSpot) => {
      const f = now.current, a = ART[f.art], el = root.current!;
      const [gx, gy, gw, gh] = a.net, [mx, my] = spot === 'goal' ? [gx + gw / 2, gy + gh / 2] : a.mags[spot]!;
      const W = el.clientWidth, H = el.clientHeight, k = spot === 'goal' ? 3.2 : (Math.hypot(W, H) / (a.s * f.u)) * 1.12;
      const cx = mx * f.u, cy = my * f.u;
      return { origin: `${cx}px ${cy}px`, near: `translate(${W / 2 - f.x - cx}px, ${H / 2 - f.y - cy}px) scale(${k})` };
    };
    let live: Animation[] = [];
    const play = async (spot: RoomSpot, out: boolean, onCover?: () => void) => {
      const el = root.current!, w = world.current!, calm = reduced(), ms = calm ? CALM_MS : FLY_MS;
      live.forEach((x) => x.cancel());
      el.style.visibility = 'visible';
      const { origin, near } = frames(spot), dir: PlaybackDirection = out ? 'normal' : 'reverse';
      w.style.transformOrigin = origin;
      const opts: KeyframeAnimationOptions = { duration: ms, fill: 'both', direction: dir };
      const mine = live = [
        el.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], opts),
        ...(calm ? [] : [w.animate([{ transform: 'none', easing: 'cubic-bezier(.6,0,.75,.35)' }, { transform: near, offset: 0.74 }, { transform: near }], opts)]),
      ];
      const cover = window.setTimeout(() => onCover?.(), calm ? 0 : ms * 0.7);
      await Promise.all(mine.map((x) => x.finished)).catch(() => {});
      if (live !== mine) { clearTimeout(cover); return; } // a newer flight took over
      if (out) el.style.visibility = 'hidden';
      mine.forEach((x) => x.cancel());
      live = [];
    };
    return { leave: (to, onCover) => play(to, true, onCover), arrive: (from) => play(from, false) };
  }, []);

  const a = ART[fit.art], u = fit.u, px = (v: number) => `${v * u}px`;
  const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: px(x), top: px(y), width: px(w), height: px(h) });
  const lab = ([x, y, size]: [number, number, number]): CSSProperties => ({ left: px(x), top: px(y), fontSize: `max(${px(size)}, 11.5px)` });
  const shelf = fit.mode === 'room', shirtUp = shelf || a.wide, filed = value !== null, started = list.some((t) => scores[t.id] !== undefined);
  const pts = [...a.mags.slice(0, list.length), a.goal], walked = filed ? pts.length : Math.max(0, next) + 1;
  const [picX, picY, picW, picH] = a.pic;
  const pic = { className: 'rm-pic', alt: '', draggable: false, sizes: `${Math.ceil(picW * u)}px`, srcSet: a.widths.map((w) => `${a.src}-${w}.webp ${w}w`).join(', '), src: `${a.src}-${a.widths[1]}.webp` };
  const openShirt = (from: DOMRect | 'menu') => { setMenu(false); setStory(from); };

  return (
    <div ref={root} className={`rm rm--${a.wide ? 'desk' : 'phone'} rm--${fit.mode} ${ready ? 'is-ready' : ''}`} inert={hidden}
      style={{ '--u': `${u}px`, '--head': `${fit.head}px`, '--foot': `${fit.foot}px` } as CSSProperties}>
      <div className="rm-world" ref={world} style={{ left: fit.x, top: fit.y }}>
        {/* A window wider than the picture: it lies turned over against each of its own edges, so the wall runs on. */}
        {fit.x + picX * u > 0.5 ? [-1, 1].map((k) => <img key={fit.art + k} {...pic} className="rm-pic is-over" style={box(picX + k * (picW - 0.8), picY, picW, picH)} />) : null}
        <img key={fit.art} {...pic} style={box(picX, picY, picW, picH)} onLoad={() => setReady(true)} />

        <svg className="rm-cord" aria-hidden width="1" height="1" viewBox="0 0 1 1">
          <g transform={`scale(${u})`}>
            <polyline points={pts.map((p) => p.join()).join(' ')} strokeWidth={a.wide ? 4 : 5} strokeDasharray={a.wide ? '0 9' : '0 12'} />
            {walked > 1 ? <polyline points={pts.slice(0, walked).map((p) => p.join()).join(' ')} strokeWidth={a.wide ? 4 : 5} /> : null}
          </g>
        </svg>

        {/* The goal: empty until the run is filed, then what it was worth. */}
        {filed ? <button type="button" className="rm-goal" style={box(...a.net)} onClick={onReport} aria-label={`Worth ${value} today. Open the report`}>{value}</button>
          : <div className="rm-goal" style={box(...a.net)} />}

        {list.map((t, i) => {
          const isNext = i === next, d = isNext ? a.n : a.s, [x, y] = a.mags[i]!, score = scores[t.id], done = score !== undefined;
          const cls = `rm-mag ${isNext ? 'is-next' : ''} ${done ? 'is-done' : ''}`, st = box(x - d / 2, y - d / 2, d, d);
          const face = <img src={`${A}icon-${ICON[t.id]}.webp`} alt="" draggable={false} />;
          if (!isNext && !done) return <div key={t.id} className={cls} style={st} role="img" aria-label={`${t.name}, still to come`} onClick={() => setNudge((v) => v + 1)}>{face}</div>;
          return (
            <button key={t.id} type="button" className={cls} style={st} onClick={() => onPlay(i)}
              aria-label={done ? `${t.name}: ${Math.round(score)} out of 100, ${MARK_WORD[markOf(score)].toLowerCase()}. See how it went` : `Play ${t.name}`}>
              {isNext ? <i key={nudge} className={nudge ? 'ring is-nudged' : 'ring'} /> : null}
              {face}
              {done ? <span className="rm-score"><svg viewBox="0 0 18 18" aria-hidden><path d="M2 9l5 5L16 3" /></svg>{Math.round(score)}</span> : null}
            </button>
          );
        })}

        <div className="rm-lcd" style={box(...a.lcd)}>{hidden ? null : <Lcd />}</div>

        {shirtUp && shirt ? (
          <button type="button" className={`rm-shirt ${story && story !== 'menu' ? 'is-up' : ''}`} style={box(a.shirt[0], a.shirt[1], a.shirt[2], a.shirt[2])}
            onClick={(e) => openShirt(e.currentTarget.getBoundingClientRect())} aria-label={`Shirt of the day: ${shirt.name}`}><KitShirt file={shirt} /></button>
        ) : null}
        {shelf ? (
          <>
            <Bobblehead style={box(a.bob[0], a.bob[1], a.bob[2], (a.bob[2] * 2048) / 822)} idle={!hidden} />
            <Label href={record} style={lab(a.record)} className="is-ink">Your<br />record</Label>
            <Label href={archive} style={lab(a.archive)} className="is-ink is-plate">Archive</Label>
            {date ? binderDays(date).map((d, i) => <span key={i} className="rm-lab is-ink" aria-hidden style={lab([a.days[0][i]!, a.days[1], a.days[2]])}>{d}</span>) : null}
          </>
        ) : null}
      </div>

      <header className="rm-bar">
        <a className="rm-wm" href="/" aria-label="FootballScouted"><Wordmark /></a>
        {shelf || (shirtUp && !record && !archive) ? <a className="rm-link" href="/games">All games</a>
          : <button type="button" className="rm-link" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>Menu</button>}
      </header>

      <div className="rm-foot">
        <h1>{filed ? <>New run<br /> at midnight</> : <>What are you<br /> worth today?</>}</h1>
        <button type="button" className="rm-start" onClick={() => (filed ? onReport() : onPlay(next))}>{filed ? 'Report' : started ? 'Continue' : 'Start'}</button>
      </div>

      {menu ? (
        <>
          <div className="rm-shade" onClick={() => setMenu(false)} />
          <nav className="rm-menu" aria-label="Menu" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false); }}>
            {shirt && !shirtUp ? <button type="button" onClick={() => openShirt('menu')}>Shirt of the day</button> : null}
            {record ? <a href={record}>Your record</a> : null}
            {archive ? <a href={archive}>Archive</a> : null}
            <a href="/games">All games</a>
          </nav>
        </>
      ) : null}
      {story && shirt ? <ShirtStory file={shirt} from={story === 'menu' ? null : story} onClose={() => setStory(null)} /> : null}
    </div>
  );
}

/** Words on an object. With a page behind them they are a link; without one they are part of the picture. */
function Label({ href, className, style, children }: { href?: string; className: string; style: CSSProperties; children: React.ReactNode }) {
  return href ? <a className={`rm-lab is-link ${className}`} style={style} href={href}>{children}</a> : <span className={`rm-lab ${className}`} style={style} aria-hidden>{children}</span>;
}
