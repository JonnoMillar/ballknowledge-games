'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { dayNumber } from '../../src/lib/daily';
import { bandOf, GRADE_COLOUR } from '../../src/lib/run/score';
import type { RoomDay, RoomRecord } from './Room';

/** Your scout's ID card: it hangs on the wall, and comes to hand to be read or signed. The name is kept in this browser. */
const KEY = 'scout.name.v1', LONGEST = 16;
export function useName(): [string, (v: string) => void] {
  const [name, setName] = useState('');
  useEffect(() => { try { setName(localStorage.getItem(KEY) ?? ''); } catch { /* private mode */ } }, []);
  return [name, (v) => { setName(v); try { localStorage.setItem(KEY, v.trim()); } catch { /* private mode, or full */ } }];
}

export interface IdProps { date: string; stats: RoomRecord; week: RoomDay[]; name: string }

/** What is printed and written on it. `onName`: it is in the hand, and can be signed. */
function Print({ date, stats, week, name, onName }: IdProps & { onName?: (v: string) => void }) {
  return (
    <span className="id-print">
      <span className="id-band">Scout<b>#{dayNumber(date)}</b></span>
      <span className="id-body">
        {onName ? <input className="id-name" value={name} maxLength={LONGEST} placeholder="Your name" aria-label="Your name" autoComplete="off" spellCheck={false} enterKeyHint="done"
          onChange={(e) => onName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          : <span className={`id-name ${name ? '' : 'is-blank'}`}>{name || 'Your name'}</span>}
        <span className="id-stat"><i>Streak</i><b>{stats.streak}</b></span>
        <span className="id-stat"><i>Best</i><b>{stats.best ?? '–'}</b></span>
        <span className="id-week">
          {week.map((d) => (
            <span key={d.date} className={d.r === undefined ? 'is-open' : ''} aria-label={`${d.day}: ${d.says}`}>
              {onName && d.r !== undefined ? <em>{d.says.replace(/\..*/, '')}</em> : null}
              <u style={d.r === undefined ? undefined : { height: `${Math.max(8, (d.r - 15) * (onName ? 1 : 1.17))}%`, background: GRADE_COLOUR[bandOf(d.r)] }} />
              <small aria-hidden>{d.day[0]}</small>
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

export function IdCard({ style, up, onOpen, ...p }: IdProps & { style: CSSProperties; up: boolean; onOpen: (from: DOMRect) => void }) {
  return (
    <button type="button" className={`rm-id ${up ? 'is-up' : ''}`} style={style} onClick={(e) => onOpen(e.currentTarget.getBoundingClientRect())}
      aria-label={`Your card. Day ${dayNumber(p.date)}, streak ${p.stats.streak}, best ${p.stats.best ?? 'none yet'}`}>
      <span className="id"><img src="/journey/room/id-card.webp" alt="" draggable={false} /><Print {...p} /></span>
    </button>
  );
}

/** The card in the hand: it comes forward from its hook (`from`), or down into view where there is none, its lanyard running up out of sight. */
export function IdStory({ from, onName, onClose, ...p }: IdProps & { from: DOMRect | null; onName: (v: string) => void; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null), held = useRef<HTMLDivElement>(null), done = useRef<HTMLButtonElement>(null);
  const shut = useRef<() => void>(onClose);
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, back = document.activeElement as HTMLElement | null;
    const b = held.current!.getBoundingClientRect();
    const start = calm ? 'none' : from ? `translate(${from.left - b.left}px, ${from.top - b.top}px) scale(${from.width / b.width})` : 'translateY(-100vh) rotate(-5deg)';
    const go = (dir: PlaybackDirection) => {
      const o: KeyframeAnimationOptions = { duration: calm ? 160 : dir === 'normal' ? 560 : 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', direction: dir };
      return [
        root.current!.animate([{ backgroundColor: 'rgba(6,22,26,0)' }, { backgroundColor: 'rgba(6,22,26,.82)' }], o),
        held.current!.animate([{ transform: start, opacity: calm ? 0 : 1 }, { transform: 'none', opacity: 1 }], o),
        done.current!.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, delay: calm || dir === 'reverse' ? 0 : 240 }),
      ];
    };
    go('normal');
    let going = false;
    shut.current = () => {
      if (going) return;
      going = true;
      void Promise.all(go('reverse').map((x) => x.finished)).catch(() => {}).then(() => { onClose(); back?.focus({ preventScroll: true }); });
    };
    done.current!.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') shut.current(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rm-story is-id" ref={root} role="dialog" aria-modal="true" aria-label="Your card" onClick={() => shut.current()}>
      <div className="id" ref={held} onClick={(e) => e.stopPropagation()}><img src="/journey/room/id-card.webp" alt="" draggable={false} /><Print {...p} onName={onName} /></div>
      <button type="button" className="id-back" ref={done} onClick={() => shut.current()}>Put it back</button>
    </div>
  );
}
