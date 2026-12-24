'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Back from '../../../components/Back';
import { markDone } from '../../../src/lib/today';
import Sticker, { EmptySticker, Figure, StickerFace, neutral, solid, type Ground } from '../../../components/Sticker';
import SearchSheet from '../../../components/SearchSheet';
import Slab, { GradeChip } from '../../../components/Slab';
import ClubBadge, { shortClubName } from '../../../components/ClubBadge';
import { buildIndex, type SearchIndex } from '../../../src/lib/search/index';
import { decodeNames, type NameEntry, type NameRow } from '../../../src/lib/chain/client';
import { recordCards, type CardNews } from '../../../src/lib/collection';
import { localDate } from '../../../src/lib/daily';
import { GRADE_WORD, gradeRank } from '../../../src/lib/chain/grade';
import { plateName } from '../../../src/lib/short-name';
import { plateFit } from '../../../src/lib/name-fit';
import { cardPoints, NAME, runPoints, STEPS, runGrade, shareLine } from '../lib/rules';
import Medal from './Medal';
import Slam from './Slam';
import { loadRun, saveRun, type Run } from '../lib/progress';
import type { StepCard, StepClub, StepDay, StepGiven, Verdict } from '../lib/types';

/**
 * The step run: one gap at a time. PLAYER — ? — CLUB, lock it in, it is
 * graded, the board slides on to CLUB — ? — NEW PLAYER, four times.
 *
 * Today is the player's own date; `?date=` opens a past day from the
 * archive. Every pick is judged by /api/step/pick. The verdict opens like a
 * pack (Slam), then says which club linked the pick and the obvious answer;
 * the schedule keeps that answer out of the day's other steps. The deepest
 * answers wait for the end.
 */
export default function Step() {
  const [day, setDay] = useState<StepDay | null | undefined>(undefined);
  const [archived, setArchived] = useState(false);
  useEffect(() => {
    const today = localDate();
    const q = new URLSearchParams(location.search).get('date');
    const date = q && /^\d{4}-\d{2}-\d{2}$/.test(q) && q < today ? q : today;
    setArchived(date !== today);
    fetch(`/api/step/day?date=${date}`)
      .then((r) => (r.ok ? (r.json() as Promise<StepDay>) : null))
      .then(setDay, () => setDay(null));
  }, []);

  return (
    <div className="app step">
      <header className="masthead">
        <Back href="/chain" label="Chain" />
        <a className="masthead__brand display" href="/step">
          <StepMark />
          {NAME}
        </a>
        <div className="masthead__meta">
          {day ? <span>#{day.day}</span> : null}
          <nav className="masthead__nav" aria-label="Site">
            <a className="masthead__button" href="/step/archive">Archive</a>
            <a className="masthead__button" href="/collection">Cards</a>
          </nav>
        </div>
      </header>
      <main className="step__main">
        {day === undefined ? null : day === null ? (
          <p className="step__none">{archived ? 'No run that day.' : 'No run today. Back tomorrow.'}</p>
        ) : (
          <Game key={day.date} day={day} />
        )}
      </main>
    </div>
  );
}

export function useAlbum(): SearchIndex<NameEntry> | null {
  const [index, setIndex] = useState<SearchIndex<NameEntry> | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/names')
      .then((r) => r.json() as Promise<{ players: NameRow[] }>)
      .then((d) => { if (live) setIndex(buildIndex(decodeNames(d.players))); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return index;
}

function Game({ day }: { day: StepDay }) {
  const [run, setRun] = useState<Run>(() => loadRun(day.date, STEPS));
  const open = run.findIndex((v) => v === null);
  const done = open === -1;
  // The step on screen: the first open one, or the last one locked until Next is pressed.
  const [view, setView] = useState(done ? STEPS - 1 : open);
  const [finished, setFinished] = useState(done);
  // A run finished before this page loaded opens on its summary without the cards flying to the collection.
  const [doneOnLoad] = useState(done);
  const [chosen, setChosen] = useState<NameEntry | null>(null);
  const [searching, setSearching] = useState(false);
  const [pending, setPending] = useState(false);
  const [news, setNews] = useState<CardNews>(null);
  // A verdict just judged plays its reveal; until it ends the strip and pips keep the result back.
  const [revealing, setRevealing] = useState(false);
  const index = useAlbum();
  // Tells the hubs. Keyed by the run's own date, so an archive run never counts as today.
  useEffect(() => { if (done) markDone('step', day.date); }, [done, day.date]);

  const step = day.steps[view]!;
  const verdict = run[view] ?? null;
  const taken = useMemo(() => new Set([
    ...day.steps.map((s) => s.player.id),
    ...run.flatMap((v) => (v ? [v.pick.id] : [])),
  ]), [day, run]);

  async function lock() {
    if (!chosen || pending || verdict) return;
    setPending(true);
    const res = await fetch('/api/step/pick', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ date: day.date, step: view, pick: chosen.id, earlier: run.flatMap((v) => (v ? [v.pick.id] : [])) }),
    }).then((r) => (r.ok ? (r.json() as Promise<Verdict>) : null), () => null);
    setPending(false);
    // A pick that was never judged is not spent.
    if (!res) return;
    const next = run.map((v, i) => (i === view ? res : v));
    setRun(next);
    saveRun(day.date, next);
    setChosen(null);
    setRevealing(true);
    if (res.held && res.grade && res.pick.clubs) {
      const clubs = res.pick.clubs;
      const n = recordCards([{
        id: res.pick.id, name: res.pick.name, grade: res.grade, board: day.date,
        via: clubs.map((c) => c.club.name), clubs: clubs.map((c) => c.id), date: localDate(),
        source: { label: `${NAME} #${day.day}`, href: `/step?date=${day.date}` },
        ...(res.pick.image ? { image: res.pick.image } : {}),
      }]);
      setNews(n[res.pick.id] ?? null);
    } else setNews(null);
  }

  function next() {
    setNews(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === STEPS - 1) setFinished(true);
    else setView(view + 1);
  }

  if (finished && done) return <Summary day={day} run={run} fresh={!doneOnLoad} />;

  const clubName = shortClubName(step.club.club.name);
  const playerName = plateName(step.player.id, step.player.name);

  return (
    <>
      <ol className="step-pips" aria-label="Steps">
        {run.map((v, i) => (
          <li key={i} className={`step-pip ${i === view ? 'is-current' : ''} ${v && !(revealing && i === view) ? (v.held ? 'is-held' : 'is-missed') : ''}`}>
            {v && !(revealing && i === view) ? (v.held ? '✓' : '✕') : i + 1}
          </li>
        ))}
      </ol>

      <Track
        day={day} run={run} view={view} chosen={chosen} hidden={revealing ? view : -1}
        reveal={{ play: true, news: news ?? undefined, onDone: () => setRevealing(false) }}
        onOpen={() => !verdict && setSearching(true)}
      />

      <section className="step-act" aria-live="polite">
        {verdict ? (
          revealing ? null : (
            <>
              <div className="step-verdict">
                {verdict.held ? <span className="step-verdict__kicker">Ball knowledge</span> : null}
                <After verdict={verdict} playerFirst={step.playerFirst} />
              </div>
              <button type="button" className="lobby-play" onClick={next}>{view === STEPS - 1 ? 'Your run' : 'Next'}</button>
            </>
          )
        ) : chosen ? (
          <>
            <button type="button" className="lobby-play" onClick={lock} disabled={pending}>{pending ? 'Locking…' : 'Lock it in'}</button>
            <button type="button" className="lobby-quiet lobby-small" onClick={() => setSearching(true)}>Change</button>
          </>
        ) : (
          <>
            <p className="step-act__rule">
              {step.playerFirst
                ? <>Played for one of <b>{playerName}’s</b> clubs and for <b>{clubName}</b></>
                : <>Played for <b>{clubName}</b> and one of <b>{playerName}’s</b> clubs</>}
            </p>
            <button type="button" className="lobby-play" onClick={() => setSearching(true)}>Name a player</button>
          </>
        )}
      </section>

      <SearchSheet
        slot={searching ? view : null}
        title={`Step ${view + 1}`}
        between={step.playerFirst ? [playerName, clubName] : [clubName, playerName]}
        current={chosen}
        index={index}
        taken={taken}
        onPick={(id) => { setChosen(index?.find((e) => e.player.id === id)?.player ?? null); setSearching(false); }}
        onRemove={() => { setChosen(null); setSearching(false); }}
        onClose={() => setSearching(false)}
      />
    </>
  );
}

/**
 * The whole run as one strip, P1 ? C1 ? P2 ? C2 ? P3, slid so the step on
 * screen is in the middle. Moving on is the strip sliding one club along.
 * `hidden` is the gap whose verdict is being revealed: the reveal plays in it.
 * `reveal` is for the step on screen (its card's New tag, the end of its reveal).
 * `medals`: the run's board. The pick is only its name (no photo: anyone can be named, and few have one), with its
 * grade over it in place of the graded case.
 */
export function Track({ day, run, view, chosen, hidden, reveal, medals = false, onOpen }: {
  day: StepDay; run: Run; view: number; chosen: NameEntry | null; hidden: number; reveal: Reveal; medals?: boolean; onOpen: () => void;
}) {
  const items: ({ kind: 'player'; p: StepGiven } | { kind: 'club'; c: StepClub } | { kind: 'gap'; i: number })[] = [];
  day.steps.forEach((s, i) => {
    if (i === 0) items.push(s.playerFirst ? { kind: 'player', p: s.player } : { kind: 'club', c: s.club });
    items.push({ kind: 'gap', i });
    items.push(s.playerFirst ? { kind: 'club', c: s.club } : { kind: 'player', p: s.player });
  });
  const near = (k: number) => k >= view * 2 && k <= view * 2 + 2;

  const linkState = (gap: number) => {
    const v = gap === hidden ? null : run[gap];
    return v ? (v.held ? 'link--held' : 'link--broken') : '';
  };

  return (
    <div className="step-track" aria-label={`Step ${view + 1} of ${STEPS}`}>
      <div className="step-track__strip" style={{ ['--at' as string]: view }}>
        {items.flatMap((it, k) => {
          const cell = it.kind === 'player'
            ? <StickerFace player={it.p} image={it.p.image ?? undefined} ground={solid(it.p.ground)} className="sticker--still" />
            : it.kind === 'club'
              ? <ClubSticker c={it.c} />
              : <Gap index={it.i} verdict={run[it.i] ?? null} reveal={it.i === view ? { ...reveal, play: reveal.play && it.i === hidden } : null} live={it.i === view} chosen={it.i === view ? chosen : null} playerFirst={day.steps[it.i]!.playerFirst} medals={medals} onOpen={onOpen} />;
          const els = [<div key={`c${k}`} className={`step-track__cell ${near(k) ? 'is-near' : ''}`}>{cell}</div>];
          // The link after cell k joins it to cell k + 1; both touch gap floor(k / 2).
          if (k < items.length - 1) {
            els.push(
              <span key={`l${k}`} className={`link link--h step-track__link ${near(k) && near(k + 1) ? 'is-near' : ''} ${linkState(Math.floor(k / 2))}`} aria-hidden>
                {medals ? (
                  <svg className="link__drawn" viewBox="0 0 60 12" preserveAspectRatio="none"><path d={Math.floor(k / 2) % 2 ? 'M1 5 Q30 10 59 6' : 'M1 7 Q30 2 59 6'} /></svg>
                ) : <span className="link__rule" />}
              </span>,
            );
          }
          return els;
        })}
      </div>
    </div>
  );
}

type Reveal = { play: boolean; news?: CardNews; cap?: number; onAt?: (rank: number) => void; onDone: () => void };

/**
 * The gap: a silhouette to tap, the name you chose, or the pick once judged.
 * A verdict opens here (Slam over the pick) and a card that held stays here
 * in its case; a miss is the greyed pick with a ✕.
 */
function Gap({ index, verdict, reveal, live, chosen, playerFirst, medals, onOpen }: {
  index: number; verdict: Verdict | null; reveal: Reveal | null; live: boolean; chosen: NameEntry | null; playerFirst: boolean; medals: boolean; onOpen: () => void;
}) {
  if (verdict && medals) {
    return (
      <div className="step-gap step-gap--medal" aria-label={verdict.held && verdict.grade ? `${verdict.pick.name}, ${GRADE_WORD[verdict.grade]}` : undefined}>
        <StickerFace player={verdict.pick} image={undefined} ground={neutral()} className={`sticker--still ${verdict.held ? '' : 'step-gap--missed'}`} />
        <Medal key={index} verdict={verdict} news={reveal?.news} play={reveal?.play ?? false} onAt={reveal?.onAt} onDone={reveal?.onDone ?? (() => {})} />
      </div>
    );
  }
  // The hidden copy keeps the gap's room, on the pick's final ground: after a miss React keeps it as the gap's sticker, so nothing re-develops.
  if (verdict && (reveal?.play || verdict.held)) {
    return (
      <div className="step-gap step-gap--card" aria-label={verdict.held && verdict.grade ? `${verdict.pick.name}, ${GRADE_WORD[verdict.grade]}` : undefined}>
        <StickerFace player={verdict.pick} image={verdict.pick.image ?? undefined} ground={verdict.held ? cardGround(verdict.pick, playerFirst) : neutral()} className="sticker--still step-gap__room" aria-hidden />
        <Slam key={index} verdict={verdict} ground={cardGround(verdict.pick, playerFirst)} news={reveal?.news} play={reveal?.play ?? false} cap={reveal?.cap} onDone={reveal?.onDone ?? (() => {})} />
      </div>
    );
  }
  if (verdict) {
    return (
      <div className="step-gap">
        <StickerFace
          player={verdict.pick}
          image={verdict.pick.image ?? undefined}
          ground={neutral()}
          className="sticker--still step-gap--missed"
        />
        <span className="step-miss step-miss--sm" aria-label="Doesn’t fit">✕</span>
      </div>
    );
  }
  if (live && chosen) {
    return (
      <button type="button" className="step-gap step-gap--chosen" onClick={onOpen} aria-label={`${chosen.name}, tap to change`}>
        <Sticker player={chosen} image={medals ? undefined : chosen.image} ground={neutral()} flag={false} />
      </button>
    );
  }
  if (live) return <EmptySticker index={index} focused={false} over={false} onFocus={onOpen} hint="Who?" />;
  return (
    <div className="sticker sticker--empty sticker--still step-gap--later" aria-hidden>
      <span className="sticker__photo"><Figure tone="var(--silhouette-figure)" /></span>
      <span className="sticker__plate"><span className="sticker__hint">?</span></span>
    </div>
  );
}

/**
 * After the reveal: the club that linked the pick to the given (or that it
 * does not fit), then the obvious answer unless that was the pick.
 */
export function After({ verdict, playerFirst }: { verdict: Verdict; playerFirst: boolean }) {
  const via = verdict.held ? verdict.pick.clubs?.[0] : undefined;
  const o = verdict.obvious;
  return (
    <div className="step-after">
      {via && verdict.grade ? <p className="step-points display">+{cardPoints(verdict.grade, verdict.depth ?? 0)} <span>points</span></p> : null}
      {via ? (
        <p className="step-via">
          <span className="step-via__kicker">Linked by</span>
          <ClubBadge clubId={via.id} club={via.club} size={22} />
          <b>{shortClubName(via.club.name)}</b>
        </p>
      ) : <p className="step-verdict__head display">{verdict.pick.id === '' ? 'Out of time' : 'Doesn’t fit'}</p>}
      {o && o.id !== verdict.pick.id ? (
        <div className="step-obvious">
          {o.image && o.image.fit !== 'kit' ? <StickerFace player={o} image={o.image} ground={cardGround(o, playerFirst)} className="sticker--still" /> : null}
          <div className="step-obvious__text">
            <span className="step-via__kicker">The obvious one</span>
            <b>{o.name}</b>
            {o.clubs ? <span className="step-obvious__via">via {shortClubName(o.clubs[0].club.name)}</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** A number that counts up to its value once (the day's total landing); still when `run` is false or motion is reduced. */
function Tally({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(run ? 0 : to);
  useEffect(() => {
    if (!run || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return; }
    const t0 = performance.now() + 500;
    let raf = 0;
    const tick = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / 1100));
      setN(Math.round(to * (1 - (1 - u) ** 3)));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return <>{n.toLocaleString('en-GB')}</>;
}

/** A club as a sticker: its crest on its colour, its name on the plate. */
function ClubSticker({ c }: { c: StepClub }) {
  const name = shortClubName(c.club.name);
  const plate = plateFit(name);
  return (
    <div className="sticker sticker--still step-club" title={c.club.name}>
      <div className="sticker__photo" style={{ background: c.colour }}>
        <span className="step-club__crest"><ClubBadge clubId={c.id} club={c.club} size={56} /></span>
      </div>
      <div className="sticker__plate">
        <span className={`sticker__name ${name.length > 10 ? 'sticker__name--long' : ''} ${plate.className}`} style={plate.style}>{name.toUpperCase()}</span>
      </div>
    </div>
  );
}

/** A pick's ground: the club it shared with the given on that side, the step's club on the other. */
export function cardGround(card: StepCard, playerFirst: boolean): Ground {
  if (!card.clubs) return neutral();
  const [via, club] = card.clubs;
  return playerFirst
    ? { a: via.colour, b: club.colour, liveA: true, liveB: true }
    : { a: club.colour, b: via.colour, liveA: true, liveB: true };
}

/** Once the cards have dealt in, each that held flies into View collection, one after another, and the button pulses as it lands. */
const COLLECT_AT = 1100;
const COLLECT_EVERY = 380;
const COLLECT_MS = 560;

/**
 * The end of the run: the word, the cards, the share, then the deepest
 * answers. `fresh` (the run just ended here) sends a copy of each card that
 * held into View collection; the cards stay put, the run still reads.
 */
export function Summary({ day, run, fresh = false }: { day: StepDay; run: Run; fresh?: boolean }) {
  const cards = useRef<HTMLOListElement>(null);
  const collect = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!fresh || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers: number[] = [];
    const flying: HTMLElement[] = [];
    // On a short screen bring the button up first, so the cards land somewhere you can see.
    timers.push(window.setTimeout(() => {
      const b = collect.current?.getBoundingClientRect();
      if (b && b.bottom > window.innerHeight - 16) collect.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, COLLECT_AT - 500));
    cards.current?.querySelectorAll<HTMLElement>(':scope > li > .slab').forEach((el, i) => {
      timers.push(window.setTimeout(() => {
        const btn = collect.current;
        if (!btn) return;
        const r = el.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        const copy = el.cloneNode(true) as HTMLElement;
        copy.setAttribute('aria-hidden', 'true');
        copy.classList.add('step-end__flying');
        Object.assign(copy.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
        copy.style.setProperty('--sticker-w', getComputedStyle(el).getPropertyValue('--sticker-w'));
        document.body.append(copy);
        flying.push(copy);
        const s = 0.16;
        const tx = b.left + b.width / 2 - (r.left + (r.width * s) / 2);
        const ty = b.top + b.height / 2 - (r.top + (r.height * s) / 2);
        copy.animate([
          { transform: 'none', opacity: 1 },
          { transform: `translate(${tx * 0.45}px, ${ty * 0.45 - 36}px) scale(0.55)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: 0.4 },
        ], { duration: COLLECT_MS, easing: 'cubic-bezier(0.5, 0, 0.6, 1)' }).onfinish = () => {
          copy.remove();
          btn.animate([
            { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(20, 18, 16, 0.35)' },
            { transform: 'scale(1.12)', boxShadow: '0 0 0 6px rgba(20, 18, 16, 0.12)', offset: 0.35 },
            { transform: 'scale(1)', boxShadow: '0 0 0 12px rgba(20, 18, 16, 0)' },
          ], { duration: 380, easing: 'ease-out' });
          navigator.vibrate?.(10);
        };
      }, COLLECT_AT + i * COLLECT_EVERY));
    });
    return () => { timers.forEach(clearTimeout); flying.forEach((c) => c.remove()); };
  }, [fresh]);
  const grades = run.map((v) => v?.grade ?? null);
  const word = runGrade(grades);
  const total = runPoints(run.map((v) => (v ? { grade: v.held ? v.grade : null, depth: v.depth } : null)));
  // The first card at the run's deepest grade, the one that catches the light.
  const ranks = grades.map((g) => (g ? gradeRank(g) : -1));
  const deepest = Math.max(...ranks) >= 0 ? ranks.indexOf(Math.max(...ranks)) : -1;
  const [copied, setCopied] = useState(false);
  async function share() {
    await navigator.clipboard?.writeText(shareLine(day.day, grades, total)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <section className="step-end">
      {/* The result on its own stage: a lit panel over the page's pattern, so the eye goes to the plaque and the cards. */}
      <div className="step-end__stage" data-grade={word ?? undefined}>
      <div className="step-end__head">
        <span className="step-verdict__kicker">Ball knowledge</span>
        {word ? <GradeChip grade={word} shine /> : <span className="step-end__none display">None</span>}
        <p className="step-end__total"><b className="display"><Tally to={total} run={fresh} /></b> points</p>
      </div>
      <ol className="step-end__cards" ref={cards}>
        {run.map((v, i) => (
          <li key={i} className={i === deepest ? 'is-deepest' : undefined} style={{ ['--i' as string]: i }}>
            {v && v.held && v.grade
              ? <>
                <Slab grade={v.grade} player={v.pick} image={v.pick.image ?? undefined} ground={cardGround(v.pick, day.steps[i]!.playerFirst)} size="sm" />
                <span className="step-end__pts display">{cardPoints(v.grade, v.depth ?? 0)}</span>
              </>
              : (
                <div className="step-end__miss">
                  {v ? <StickerFace player={v.pick} image={v.pick.image ?? undefined} ground={neutral()} className="sticker--still step-gap--missed" /> : null}
                  <span className="step-miss" aria-label="Doesn’t fit">✕</span>
                </div>
              )}
          </li>
        ))}
      </ol>
      </div>
      <div className="step-end__actions">
        <button type="button" className="lobby-play" onClick={share}>{copied ? 'Copied' : 'Share'}</button>
        <a className="lobby-quiet" href="/collection" ref={collect}>View collection</a>
      </div>

      <h2 className="step-end__sub display">Deepest answers</h2>
      <ol className="step-end__deep">
        {run.map((v, i) => {
          const e = v?.elite;
          if (!e) return null;
          const s = day.steps[i]!;
          return (
            <li key={i} className="step-end__deepitem">
              <span className="step-end__name">{plateName(e.id, e.name)}</span>
              <span className="step-end__tag">
                {v?.pick.id === e.id ? 'You found it' : v?.grade === 'elite' ? 'Yours went deeper' : `${plateName(s.player.id, s.player.name)} · ${shortClubName(s.club.club.name)}`}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="step-end__links">
        <a className="lobby-quiet lobby-small" href="/step/archive">Archive</a>
      </p>
    </section>
  );
}

/** The mark: two links and a gap. */
export function StepMark() {
  return (
    <svg className="masthead__mark" viewBox="0 0 32 32" aria-hidden>
      <rect x="1.5" y="9" width="8" height="14" rx="1" fill="currentColor" />
      <rect x="12" y="9" width="8" height="14" rx="1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2.4 2" />
      <rect x="22.5" y="9" width="8" height="14" rx="1" fill="currentColor" />
    </svg>
  );
}

