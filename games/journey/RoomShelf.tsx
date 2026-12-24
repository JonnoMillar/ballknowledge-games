'use client';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as Press } from 'react';
import { dayNumber } from '../../src/lib/daily';

/** What lives on the laptop's shelf, laid over the picture: the radio's needle and knobs, the tea's steam, the magnets. */
const A = '/journey/room/';

/** Where the needle can rest along the dial, 0 to 1. */
const STATIONS = [0.18, 0.41, 0.66, 0.87, 0.55, 0.3, 0.76];

/** Tap the radio: it tunes along to the next station, the knobs turning with the needle. `dial` and `knobs` are placed by Room.tsx. */
export function Radio({ style, dial, knobs, idle }: { style: CSSProperties; dial: CSSProperties; knobs: [CSSProperties, CSSProperties]; idle: boolean }) {
  const [at, setAt] = useState(0), [drift, setDrift] = useState(0);
  useEffect(() => {
    if (!idle) return;
    const t = window.setInterval(() => setDrift(Math.random() * 0.03 - 0.015), 2600); // never quite on the station
    return () => clearInterval(t);
  }, [idle]);
  const p = STATIONS[at % STATIONS.length]!, turn = (k: number) => ({ transform: `rotate(${((p - 0.18) * k).toFixed(1)}deg)` });
  return (
    <button type="button" className="rm-radio" style={style} aria-label="Tune the radio" onClick={() => setAt((v) => v + 1)}>
      <span className="dial" style={dial}>
        <svg viewBox="0 0 230 62" aria-hidden>
          {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${15 + i * 10} ${i % 4 ? 48 : 41}V56`} />)}
          {[88, 92, 96, 100, 104, 108].map((n, i) => <text key={n} x={15 + i * 40} y="33">{n}</text>)}
        </svg>
        <i style={{ left: `${6.5 + (p + drift) * 87}%` }} />
      </span>
      <img src={`${A}knob-a.webp`} alt="" draggable={false} style={{ ...knobs[0], ...turn(210) }} />
      <img src={`${A}knob-b.webp`} alt="" draggable={false} style={{ ...knobs[1], ...turn(-130) }} />
    </button>
  );
}

/** Steam off the tea: three soft wisps, one after another. */
export function Steam({ style }: { style: CSSProperties }) {
  return (
    <span className="rm-steam" style={style} aria-hidden>
      {['M50 150 C30 122 68 104 50 76 S36 34 54 6', 'M50 150 C66 126 34 100 52 74 S66 32 46 4', 'M50 150 C38 120 60 106 48 80 S58 36 50 8'].map((d, i) => (
        <svg key={i} viewBox="0 0 100 160" style={{ '--i': i } as CSSProperties}><path d={d} /></svg>
      ))}
    </span>
  );
}

/** Outfield lines, back to front. One shape a day. */
const SHAPES = [[4, 3, 3], [3, 5, 2], [4, 2, 3, 1], [4, 4, 2], [3, 4, 3], [4, 1, 4, 1], [5, 3, 2], [4, 3, 1, 2]];
type Spot = [x: number, y: number];
/** The keeper, the ten and the ball, as fractions of the pitch, attacking right. */
export function shapeOf(date: string): { name: string; spots: Spot[] } {
  const rows = SHAPES[((dayNumber(date) % SHAPES.length) + SHAPES.length) % SHAPES.length]!;
  const spots: Spot[] = [[0.06, 0.5]];
  rows.forEach((n, r) => {
    const x = 0.25 + (r / (rows.length - 1)) * 0.52;
    for (let i = 0; i < n; i++) { const y = (i + 0.5) / n, edge = Math.abs(y - 0.5) * 2; spots.push([x + (n > 3 ? edge * 0.045 : 0), 0.5 + (y - 0.5) * (n < 3 ? 0.8 : 0.98)]); }
  });
  return { name: rows.join('-'), spots: [...spots, [0.9, 0.5]] };
}

/** The magnets on the tactics board: they slide into the day's shape, and stay where you drag them. */
export function Magnets({ style, size, date }: { style: CSSProperties; size: string; date: string }) {
  const { name, spots } = shapeOf(date), box = useRef<HTMLSpanElement>(null);
  const [set, setSet] = useState(false), [moved, setMoved] = useState<Record<number, Spot>>({}), [held, setHeld] = useState<number | null>(null);
  useEffect(() => { setMoved({}); const t = window.setTimeout(() => setSet(true), 900); return () => clearTimeout(t); }, [date]);
  const drag = (i: number) => (e: Press) => {
    if (held !== i) return;
    const b = box.current!.getBoundingClientRect(), keep = (v: number) => Math.min(1, Math.max(0, v));
    setMoved((m) => ({ ...m, [i]: [keep((e.clientX - b.left) / b.width), keep((e.clientY - b.top) / b.height)] }));
  };
  return (
    <span className={`rm-tactics ${set ? 'is-set' : ''}`} ref={box} style={style} role="img" aria-label={`Tactics board: ${name}`}>
      {spots.map((s, i) => {
        const ball = i === spots.length - 1, [x, y] = moved[i] ?? (set ? s : [0.14 + i * 0.07, 1.02]);
        return (
          <i key={i} className={`${ball ? 'is-ball' : ''} ${held === i ? 'is-held' : ''}`} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: ball ? `calc(${size} * .72)` : size, '--i': i } as CSSProperties}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(i); }} onPointerMove={drag(i)} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
            <img src={`${A}magnet-${ball ? 'cream' : i ? 'red' : 'gold'}.webp`} alt="" draggable={false} />
          </i>
        );
      })}
    </span>
  );
}
