'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { decodeNames, type NameEntry, type NameRow } from '../../../src/lib/chain/client';
import { GRADES, GRADE_WORD, type Grade } from '../../../src/lib/chain/grade';
import type { PortraitImage } from '../../../src/lib/portraits';
import type { LinkAnswer, LinkRound } from '../../../src/lib/run/recap';
import { gradeScore, money } from '../../../src/lib/run/score';
import { buildIndex, search, type SearchIndex } from '../../../src/lib/search/index';
import { Arrow, Disc, lastName, Mark, Pic } from './bits';

const PLAIN = '#3E639C';
type Shown = { of: 'you' | 'obvious' | 'best' | 'try'; a: LinkAnswer };

/**
 * Trace the link: the two ends, and an answer between them. Yours first; the
 * obvious one and the best are a tap away, and the search tries anybody: the
 * game's own check (/api/step/pick) marks them. `worth` is what the day would
 * have come to with a different mark here, more or less than it did.
 */
export function Link({ r, date, worth, away }: { r: LinkRound; date: string; worth: (mark: number) => number; /** This page is off screen: put the search away. */ away: boolean }) {
  const all: Shown[] = [...(r.mine ? [{ of: 'you' as const, a: r.mine }] : []), ...(r.obvious ? [{ of: 'obvious' as const, a: r.obvious }] : []), ...r.best.map((a) => ({ of: 'best' as const, a }))];
  const [tried, setTried] = useState<Shown | null>(null), [pick, setPick] = useState<string | null>(r.mine ? `you${r.mine.id}` : r.out ? 'out' : null);
  const [asking, setAsking] = useState(false);
  const key = (s: Shown) => s.of + s.a.id, row = tried ? [...all, tried] : all;
  const now = pick === 'out' ? null : row.find((s) => key(s) === pick) ?? row[0] ?? null;
  const more = now && r.kept && now.of !== 'you' ? worth(now.a.mark) : null;
  useEffect(() => { if (away) setAsking(false); }, [away]);

  const ends = [<End key="p" name={lastName(r.given.name)}><Pic face={r.given} /></End>, <End key="c" name={r.club.name}><Disc team={r.club} /></End>];
  return (
    <div className="rp-pg rp-link">
      <div className="rp-trio" inert={asking}>
        <img className="rp-bridge" src="/journey/report/bridge.webp" alt="" draggable={false} />
        {ends[r.playerFirst ? 0 : 1]}{ends[r.playerFirst ? 1 : 0]}
        <span className="rp-mid" key={now ? key(now) : 'out'}>
          {now ? <Pic face={now.a.face}><Mark is={now.a.held ? 'right' : 'wrong'} /></Pic> : <span className="rp-pic is-blank"><Mark is="out" /></span>}
          <b title={now?.a.face.name}>{now ? lastName(now.a.face.name) : ''}</b>
        </span>
      </div>
      <p className="rp-worth" aria-live="polite" inert={asking}>
        {now?.a.grade ? <span><img src={`/journey/report/medal-${GRADES.indexOf(now.a.grade) + 1}.webp`} alt="" />{GRADE_WORD[now.a.grade]}</span> : null}
        {more !== null ? <b className={more >= 0.05 ? 'is-more' : undefined}>{more >= 0.05 ? '+' : more <= -0.05 ? '−' : ''}{money(Math.abs(more))}</b> : null}
      </p>
      <div className="rp-row6" inert={asking}>
        {row.map((s) => (
          <button key={key(s)} type="button" aria-pressed={now === s} aria-label={`${WORD[s.of]}: ${s.a.face.name}`} onClick={() => setPick(key(s))}><Pic face={s.a.face} /><small>{WORD[s.of]}</small></button>
        ))}
        <button type="button" className="rp-ask" onClick={() => setAsking(true)} aria-label="Try any player">
          <span><svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg></span><small>Try one</small>
        </button>
      </div>
      {asking ? <Ask date={date} step={r.step} onClose={() => setAsking(false)} onAnswer={(a) => {
        const same = all.find((s) => s.a.id === a.id);
        if (same) setPick(key(same)); else { const s: Shown = { of: 'try', a }; setTried(s); setPick(key(s)); }
        setAsking(false);
      }} /> : null}
    </div>
  );
}
const WORD: Record<Shown['of'], string> = { you: 'You', obvious: 'Obvious', best: 'Best', try: 'Tried' };
const End = ({ name, children }: { name: string; children: React.ReactNode }) => <span className="rp-tail">{children}<small>{name}</small></span>;

/** The album, fetched the first time anybody searches and kept. */
let album: Promise<SearchIndex<NameEntry>> | null = null;
const names = () => album ??= fetch('/api/names').then((x) => x.json() as Promise<{ players: NameRow[] }>).then((d) => buildIndex(decodeNames(d.players)), (e) => { album = null; throw e; });

interface Checked { held: boolean; grade: Grade | null; depth?: number; pick: { id: string; name: string; image: PortraitImage | null } }

function Ask({ date, step, onClose, onAnswer }: { date: string; step: number; onClose: () => void; onAnswer: (a: LinkAnswer) => void }) {
  const [index, setIndex] = useState<SearchIndex<NameEntry> | null>(null), [q, setQ] = useState(''), [said, setSaid] = useState(''), [busy, setBusy] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), live = useRef(true);
  const found = useMemo(() => (index ? search(index, q, 6) : []), [index, q]);
  useEffect(() => {
    live.current = true;
    input.current!.focus({ preventScroll: true });
    names().then((x) => live.current && setIndex(x), () => live.current && setSaid('No connection'));
    // A phone's keyboard takes the bottom half: bring the field to the top while it is up, and the board back after.
    const el = box.current!, board = el.closest('.rp-board'), touch = matchMedia('(pointer: coarse)').matches;
    const up = touch ? window.setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 260) : 0;
    return () => { live.current = false; clearTimeout(up); if (touch) board?.scrollIntoView({ block: 'end', behavior: 'smooth' }); };
  }, []);

  async function check(p: NameEntry) {
    if (busy) return;
    setBusy(p.id); setSaid('');
    const res = await fetch('/api/step/pick', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date, step, pick: p.id, earlier: [] }) }).catch(() => null);
    const v = res?.ok ? (await res.json()) as Checked : null;
    if (!live.current) return;
    setBusy(null);
    // The game turns away the players it has already put on the board.
    if (!v) { setSaid(res?.status === 404 ? 'Already on the board' : 'No connection'); return; }
    onAnswer({ id: p.id, face: { name: p.name, image: v.pick.image, ground: PLAIN }, held: v.held, grade: v.held ? v.grade : null, mark: v.held ? gradeScore(v.grade, v.depth ?? 0) : 0 });
  }

  return (
    <div className="rp-find" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="rp-field" ref={box}>
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setSaid(''); }} placeholder="Any player" aria-label="Any player" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
          onKeyDown={(e) => { if (e.key === 'Enter' && found[0]) { e.preventDefault(); void check(found[0]); } }} />
        <button type="button" onClick={onClose} aria-label="Close the search"><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
      <p role="status">{said || (index && q.trim().length > 2 && !found.length ? 'Nobody by that name' : '')}</p>
      <div className="rp-found">
        {found.map((p) => <button key={p.id} type="button" className={busy === p.id ? 'is-busy' : undefined} onClick={() => void check(p)}><Pic face={{ name: p.name, image: p.image ?? null, ground: PLAIN }} /><span>{p.name}</span><Arrow /></button>)}
      </div>
    </div>
  );
}
