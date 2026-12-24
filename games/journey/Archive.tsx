import { useState, type CSSProperties } from 'react';
import { localDate } from '../../src/lib/daily';
import { RUN_START } from '../../src/lib/run/progress';
import { bandOf, bandWord, GRADE_COLOUR, money, reportValue } from '../../src/lib/run/score';

/** A day there has been. `r` and `says` once its run is filed; `left` is how many games are still open in one begun. */
export interface ArchiveDay { r?: number; says?: string; left?: number }

/** What a day was worth, short enough for its square. */
const short = (r: number) => { const v = reportValue(r); return v < 9.95 ? money(v) : `£${Math.round(v)}m`; };
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** The archive, chalked on the board: a month at a time, each day you have run hatched in its grade's colour with what it was worth. */
export function Archive({ days, date, wide, onToday }: { days: Record<string, ArchiveDay>; date: string; wide: boolean; onToday: () => void }) {
  const today = localDate(), [ym, setYm] = useState(date.slice(0, 7));
  const y = +ym.slice(0, 4), m = +ym.slice(5) - 1, lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const name = new Date(Date.UTC(y, m, 1)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  const go = (k: number) => setYm(iso(m + k < 0 ? y - 1 : m + k > 11 ? y + 1 : y, (m + k + 12) % 12, 1).slice(0, 7));
  const Turn = ({ k, off }: { k: 1 | -1; off: boolean }) => (
    <button type="button" className="ar-turn" disabled={off} onClick={() => go(k)} aria-label={k > 0 ? 'Next month' : 'Month before'}>
      <svg viewBox="0 0 60 44" aria-hidden style={k < 0 ? { transform: 'scaleX(-1)' } : undefined}><path d="M4 23 C18 20 34 21 52 22 M36 6 C42 13 48 18 55 22 C48 27 42 32 37 39" /></svg>
    </button>
  );
  return (
    <section className={`ar ${wide ? 'is-wide' : ''}`} aria-label="Archive">
      <header><h2 key={ym}>{name}<small>{y}</small></h2><nav><Turn k={-1} off={ym <= RUN_START.slice(0, 7)} /><Turn k={1} off={ym >= today.slice(0, 7)} /></nav></header>
      <ol key={ym} style={{ '--rows': Math.ceil((lead + n) / 7) } as CSSProperties}>
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <li key={d} className="wd" aria-hidden>{d}</li>)}
        {Array.from({ length: n }, (_, i) => {
          const d = iso(y, m, i + 1), day = days[d], st = { '--i': i, ...(i ? {} : { gridColumnStart: lead + 1 }), ...(day?.r !== undefined ? { '--g': GRADE_COLOUR[bandOf(day.r)] } : {}) } as CSSProperties;
          if (d > today || d < RUN_START) return <li key={d} className="is-shut" style={st}><span><i>{i + 1}</i></span></li>;
          const says = day?.says ?? (day?.left ? `${day.left} left` : null), long = new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
          const label = `${long}: ${day?.says ? `${day.says}, ${bandWord(day.r!)}` : says ?? 'play'}`;
          const cls = d === today ? 'is-today' : '', body = <><i>{i + 1}</i>{says ? <b>{day?.says ? short(day.r!) : says}</b> : null}</>;
          return (
            <li key={d} style={st} className={`${day?.says ? 'is-run' : ''} ${cls}`}>
              {d === date ? <button type="button" onClick={onToday} aria-label={label} aria-current="date">{body}</button> : <a href={d === today ? '/' : `?date=${d}`} aria-label={label}>{body}</a>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
