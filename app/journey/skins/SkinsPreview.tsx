'use client';
import { useEffect, useState } from 'react';
import { StickerFace, solid } from '../../../components/Sticker';
import Trail from '../../../games/itk/components/Trail';
import type { Pick } from '../../../games/itk/lib/progress';
import type { ItkDay, ItkRound } from '../../../games/itk/lib/types';
import { localDate } from '../../../src/lib/daily';
import { After, Track } from '../../../games/step/components/Step';
import type { StepCard, StepDay, Verdict } from '../../../games/step/lib/types';
import type { NameEntry } from '../../../src/lib/chain/client';
import { Lines } from '../../../games/tunnel/run/RunTask';
import type { RunOrderView } from '../../../games/tunnel/run/server';
import { Goals, type Thrown } from '../../../games/pin/run/RunTask';
import { SPOT, type Spot } from '../../../games/pin/lib/pitch';
import type { Answer, BoardView } from '../../../games/pin/lib/types';
import JourneyDefs from '../../../games/journey/Defs';
import { XI_LINES_URL } from '../../../games/journey/board';
import { Scoreline } from '../../../games/bluff/components/Game';
import Pitch, { type Mark } from '../../../games/bluff/components/Pitch';
import { sameAt, type At } from '../../../games/bluff/lib/match';
import type { RunMoleView } from '../../../games/bluff/server';
import { Board as SeasonBoard } from '../../../games/season-line/run/RunTask';
import type { RunSeasonView } from '../../../games/season-line/server';

/** The board skins (journey.css) in their states, on today's real days, without playing. */
export default function SkinsPreview() {
  return (
    <main className="jy-prev">
      <JourneyDefs />
      <SeasonSkins />
      <MoleSkins />
      <PinSkins />
      <OrderSkins />
      <ChainSkins />
      <SpoofedSkins />
    </main>
  );
}

function SpoofedSkins() {
  const [day, setDay] = useState<ItkDay | null>(null);
  const [take, setTake] = useState(0); // remounts the picking frame: replays the marker cross
  useEffect(() => { fetch(`/api/spoofed/day?date=${localDate()}`).then((r) => r.json()).then(setDay, () => {}); }, []);
  if (!day) return <p style={{ padding: 24 }}>Loading today’s careers…</p>;
  const [a, b] = [day.rounds[0]!, day.rounds[1] ?? day.rounds[0]!];
  return (
    <>
      <h1>Spoofed on the board</h1>
      <Frame title="Picking" note="First move picked, real: the cross rubs out, “real” in biro. Third being picked: the marker cross draws."
        action={<button type="button" onClick={() => setTake((t) => t + 1)}>Replay the cross</button>}>
        <Stage key={take} r={a} picks={[{ index: 0, fake: false }]} pending={2} />
      </Frame>
      <Frame title="Found" note="The fake (third card here) peels off; an added move leaves an empty space on the cork.">
        <Stage r={b} picks={[{ index: 2, fake: true }]} fakeIndex={2} locked />
      </Frame>
      <Frame title="Open" note="Hover a card: it lifts and the cross shows faintly.">
        <Stage r={b} picks={[]} />
      </Frame>
    </>
  );
}

/**
 * Odd Man Out on today's first XI. The taps are made up (the mole found by asking with the clock run out); the server
 * keeps nothing, and the run's record is not touched. The markup is the RunTask's own stage.
 */
function MoleSkins() {
  const [v, setV] = useState<{ open: RunMoleView; wrong: RunMoleView; first: RunMoleView; missed: RunMoleView } | null>(null);
  const [take, setTake] = useState(0); // remounts the found frames: replays the ring, the strike and the correction
  useEffect(() => {
    const post = (taps: At[], out = false) => fetch('/api/odd-man-out/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date: localDate(), n: 0, taps, out }) })
      .then((r) => r.json() as Promise<RunMoleView>);
    void (async () => {
      const probe = await post([], true), at = probe.reveal!.at;
      const others = probe.lines.flatMap((line, l) => line.map((_, k): At => [l, k])).filter((x) => !sameAt(x, at));
      const w1 = others[others.length - 2]!, w2 = others[3]!;
      const [open, wrong, first, missed] = await Promise.all([post([]), post([w1]), post([at]), post([w1, w2])]);
      setV({ open, wrong, first, missed });
    })().catch(() => {});
  }, []);
  if (!v) return <p style={{ padding: 24 }}>Loading today’s XI…</p>;
  const pickAt: At = [Math.min(2, v.open.lines.length - 1), 0];
  return (
    <>
      <h1>Odd Man Out on the board</h1>
      <Frame title="Picking" note="A name picked: the biro ring draws round it. Hover another: the ring shows faintly.">
        <Mole v={v.open} pick={pickAt} sub="Tap the one who didn’t start." button="That’s the mole" />
      </Frame>
      <Frame title="Started" note="A wrong tap: the name fades, “started” written over it.">
        <Mole v={v.wrong} sub="Started. Last go." button="That’s the mole" />
      </Frame>
      <Frame title="Found" note="Found first time: the mole ringed and struck through, who really started written above."
        action={<button type="button" onClick={() => setTake((t) => t + 1)}>Replay</button>}>
        <Mole key={`f${take}`} v={v.first} head="+100" sub="Found first time." button="Next XI" />
      </Frame>
      <Frame title="Not found" note="Both goes spent: the two wrong names faded, the mole shown the same way.">
        <Mole key={`m${take}`} v={v.missed} head="+0" sub="Not found." button="Next game" />
      </Frame>
    </>
  );
}

function Mole({ v, pick = null, head, sub, button }: { v: RunMoleView; pick?: At | null; head?: string; sub: string; button: string }) {
  const caught = v.taps.some((t) => t.right);
  const mark = (at: At): Mark => (v.taps.some((t) => !t.right && sameAt(t.at, at)) ? 'real' : pick && sameAt(pick, at) ? 'picked' : null);
  const side = { team: v.team, opponent: v.opponent, score: v.score, comp: v.comp, date: v.played, formation: v.formation };
  return (
    <div className="jy-panel--skin jy-skin-mole" style={{ '--jy-half': XI_LINES_URL } as React.CSSProperties}>
      <div className="bluff run-task run-mole">
        <div className="run-clock" role="timer"><span className="run-clock__ink" style={{ transform: 'scaleX(.6)', animation: 'none' }} /></div>
        <div className="bf-stage">
          <div className="bf-stage__head">
            <header className="bf-ask">
              <p className="run-mole__count">XI 1 of {v.of}</p>
              {head ? <h2 className="bf-ask__head display">{head}</h2> : null}
              <p className="bf-ask__sub">{sub}</p>
            </header>
            <Scoreline side={side} />
          </div>
          <div className="bf-stage__pitch">
            <Pitch lines={v.lines.map((line) => line.map((name) => ({ id: null, name, pos: '' })))} team={v.team} mark={mark} onTap={v.reveal ? null : () => {}}
              reveal={v.reveal ? { at: v.reveal.at, real: { id: null, name: v.reveal.real, pos: '' }, caught } : null} />
          </div>
          <div className="bf-stage__controls"><button type="button" className="lobby-play" disabled={!v.reveal && !pick}>{button}</button></div>
        </div>
      </div>
    </div>
  );
}

/**
 * Chain on today's real steps. The verdicts are made up from the day's own givens (a held card is today's other given,
 * graded Solid; a miss is that given as a wrong pick), so the states show without asking the server.
 */
/**
 * Pitch Pin on today's real goals. The throws are seeded (Goals keeps nothing when seeded, so the day's record is
 * untouched); the answers come from the server, which holds no state. The aiming frame plays: tap, drag, Throw.
 */
function PinSkins() {
  const [board, setBoard] = useState<BoardView | null>(null);
  const [done, setDone] = useState<Thrown[] | null>(null);
  const [late, setLate] = useState<Thrown[] | null>(null);
  const [take, setTake] = useState(0); // remounts the reveal: replays the zoom
  useEffect(() => {
    const date = localDate();
    fetch(`/api/pin/run?date=${date}`).then((r) => r.json() as Promise<BoardView>).then(async (b) => {
      setBoard(b);
      const ask = (slug: string, at: Spot) => fetch('/api/pin/throw', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ board: b.id, goal: slug, ...at }) }).then((r) => r.json() as Promise<Answer>);
      const pins: Spot[] = [{ x: 28, y: 12 }, { x: 40, y: 20 }, { x: 31, y: 9 }];
      const answers = await Promise.all(b.goals.map((g, i) => ask(g.slug, pins[i % 3]!)));
      setDone(answers.map((answer, i) => ({ pin: pins[i % 3]!, answer })));
      const last = await ask(b.goals.at(-1)!.slug, SPOT);
      setLate(answers.map((answer, i) => (i === answers.length - 1 ? { pin: null, answer: last } : { pin: pins[i % 3]!, answer })));
    }, () => {});
  }, []);
  if (!board) return <p style={{ padding: 24 }}>Loading today’s goals…</p>;
  const frame = (seed: (Thrown | null)[], key: string) => (
    <div className="jy-panel--skin jy-skin-pin">
      <Goals key={key} board={board} date={localDate()} clockMs={600_000} next="Next game" onDone={() => {}} seed={seed} />
    </div>
  );
  return (
    <>
      <h1>Pitch Pin on the board</h1>
      <Frame title="Aiming" note="Tap the sheet, drag to adjust, Throw. Nothing is saved.">{frame(board.goals.map(() => null), 'aim')}</Frame>
      <Frame title="Thrown" note="Last goal thrown: the zoom onto your pin and the biro cross, the rings, then back out."
        action={<button type="button" onClick={() => setTake((t) => t + 1)}>Replay the reveal</button>}>
        {done ? frame(done, `done${take}`) : <p>Asking the ref…</p>}
      </Frame>
      <Frame title="Out of time" note="No pin down: the spot is still shown, scored 0.">{late ? frame(late, 'late') : <p>Asking the ref…</p>}</Frame>
    </>
  );
}

/** Pecking Order on today's real five. Locked: the walk-out order as the player's line (both lines, so the second shows locked), its values from the server (it keeps nothing). */
function OrderSkins() {
  const [open, setOpen] = useState<RunOrderView | null>(null);
  const [locked, setLocked] = useState<RunOrderView | null>(null);
  useEffect(() => {
    const post = (lines: number[][]) => fetch('/api/pecking-order/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date: localDate(), lines }) }).then((r) => r.json());
    post([]).then(setOpen, () => {});
    post([[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]]).then(setLocked, () => {});
  }, []);
  if (!open || !locked) return <p style={{ padding: 24 }}>Loading today’s five…</p>;
  const noop = () => {};
  return (
    <>
      <h1>Pecking Order on the board</h1>
      <Frame title="Open" note="Drag a card, or tap two to swap (it works here). Hover lifts a card.">
        <div className="jy-panel--skin jy-skin-order"><Lines view={open} state={{ lines: [] }} date={localDate()} clockMs={60_000} next="Next" onDone={noop} onLocked={noop} /></div>
      </Frame>
      <Frame title="Locked" note="The walk-out order locked in: values on biro slips, a tick or a cross per card, the score on a note.">
        <div className="jy-panel--skin jy-skin-order"><Lines view={locked} state={{ lines: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]] }} date={localDate()} clockMs={60_000} next="Next" onDone={noop} onLocked={noop} /></div>
      </Frame>
    </>
  );
}

function ChainSkins() {
  const [day, setDay] = useState<StepDay | null>(null);
  useEffect(() => { fetch(`/api/step/day?date=${localDate()}`).then((r) => r.json()).then(setDay, () => {}); }, []);
  if (!day) return <p style={{ padding: 24 }}>Loading today’s steps…</p>;
  const s0 = day.steps[0]!, s1 = day.steps[1] ?? s0;
  const card = (p: { id: string; name: string; image: StepCard['image'] }): StepCard => ({ id: p.id, name: p.name, image: p.image, clubs: [s0.club, s0.club] });
  const pick = card(s1.player), obvious = card(s0.player);
  const held: Verdict = { held: true, grade: 'solid', depth: 0.5, pick, obvious, elite: null };
  const missed: Verdict = { held: false, grade: null, pick: { ...pick, clubs: null }, obvious, elite: null };
  const chosen: NameEntry = { id: s1.player.id, name: s1.player.name, aliases: [], ...(s1.player.image ? { image: s1.player.image } : {}) };
  return (
    <>
      <h1>Chain on the board</h1>
      <Frame title="Open" note="The gap is the ink print; tap it or the button.">
        <Chain day={day} run={[null, null]} act={<><p className="step-act__rule">Played for one of <b>{s0.player.name}’s</b> clubs and for <b>{s0.club.club.name}</b></p><button type="button" className="lobby-play">Name a player</button></>} />
      </Frame>
      <Frame title="Chosen" note="The name sits in the gap as a print.">
        <Chain day={day} run={[null, null]} chosen={chosen} act={<><button type="button" className="lobby-play">Lock it in</button><button type="button" className="lobby-quiet lobby-small">Change</button></>} />
      </Frame>
      <Frame title="Held" note="The card stays in its case; the marker lines go solid.">
        <Chain day={day} run={[held, null]} act={<><div className="step-verdict"><After verdict={held} playerFirst={s0.playerFirst} /></div><button type="button" className="lobby-play">Next step</button></>} />
      </Frame>
      <Frame title="Missed" note="The pick goes grey under a red marker cross; the lines go faint.">
        <Chain day={day} run={[missed, null]} act={<><div className="step-verdict"><After verdict={missed} playerFirst={s0.playerFirst} /></div><button type="button" className="lobby-play">Next step</button></>} />
      </Frame>
    </>
  );
}

function Chain({ day, run, chosen = null, act }: { day: StepDay; run: (Verdict | null)[]; chosen?: NameEntry | null; act: React.ReactNode }) {
  const shown = { ...day, steps: day.steps.slice(0, 2) };
  return (
    <div className="jy-panel--skin jy-skin-step">
      <div className="step cards-grade run-task run-steps">
        <div className="run-clock" role="timer"><span className="run-clock__ink" style={{ transform: 'scaleX(.6)', animation: 'none' }} /></div>
        <Track day={shown} run={run} view={0} chosen={chosen} hidden={-1} reveal={{ play: false, onDone: () => {} }} onOpen={() => {}} />
        <section className="step-act">{act}</section>
      </div>
    </div>
  );
}

/**
 * Season Line on today's board. The guesses are made up: the right club and season are found by asking (the run's
 * record lives in the browser, so the server keeps nothing).
 */
function SeasonSkins() {
  type S = { open: RunSeasonView; miss: RunSeasonView; pick: RunSeasonView; done: RunSeasonView };
  const [v, setV] = useState<S | null | false>(null);
  useEffect(() => {
    const date = localDate();
    const post = (clubs: string[], seasons: (number | null)[] = []) => fetch('/api/season-line/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date, clubs, seasons }) })
      .then((r) => (r.ok ? r.json() as Promise<RunSeasonView> : null));
    void (async () => {
      const open = await post([]);
      if (!open) return setV(false);
      let right = '', wrong = '';
      for (const c of open.clubs) {
        const t = await post([c.club]);
        if (t?.guesses[0]?.right) right = c.club; else if (!wrong) wrong = c.club;
        if (right && wrong) break;
      }
      let year = open.window[0];
      for (let y = open.window[0]; y <= open.window[1]; y++) if ((await post([right], [y]))?.season) { year = y; break; }
      const off = year === open.window[0] ? year + 2 : year - 1;
      const [miss, pick, done] = await Promise.all([post([wrong]), post([wrong, right], [off]), post([right], [year])]);
      setV(miss && pick && done ? { open, miss, pick, done } : false);
    })();
  }, []);
  if (v === false) return <p style={{ padding: 24 }}>No season today.</p>;
  if (!v) return <p style={{ padding: 24 }}>Asking for today’s season…</p>;
  const tried = (s: RunSeasonView) => s.guesses.map((g) => g.club);
  return (
    <>
      <h1>Season Line on the board</h1>
      <Frame title="Open" note="The line on the sheet, the ringed “?” at its end. Pick a club (the menu works here; nothing is sent).">
        <Season v={v.open} />
      </Frame>
      <Frame title="One miss" note="A wrong club crossed off; the squad clue written on its card.">
        <Season v={v.miss} tried={tried(v.miss)} />
      </Frame>
      <Frame title="Which season" note="Named on the second guess (the crest at the line’s end), one season missed.">
        <Season v={v.pick} tried={tried(v.pick)} />
      </Frame>
      <Frame title="Answer" note="Club and season first time: the answer on an index card.">
        <Season v={v.done} tried={tried(v.done)} />
      </Frame>
    </>
  );
}

function Season({ v, tried = [] }: { v: RunSeasonView; tried?: string[] }) {
  const [club, setClub] = useState('');
  return (
    <div className="jy-panel--skin jy-skin-season">
      <SeasonBoard v={v} tried={tried} club={club} busy={false} next="See your report" onClub={setClub} onGuess={() => {}} onSeason={() => {}} onFinish={() => {}}
        clock={<div className="run-clock" role="timer"><span className="run-clock__ink" style={{ transform: 'scaleX(.6)', animation: 'none' }} /></div>} />
    </div>
  );
}

function Frame({ title, note, action, children }: { title: string; note: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="jy-prev__opt">
      <h2>{title}</h2>
      <p>{note} {action}</p>
      <div className="jy-prev__frame">{children}</div>
    </section>
  );
}

function Stage({ r, picks, pending = null, fakeIndex = null, locked = false }: { r: ItkRound; picks: Pick[]; pending?: number | null; fakeIndex?: number | null; locked?: boolean }) {
  return (
    <div className="jy-panel--skin jy-skin-spoofed">
      <div className="itk run-task">
        <section className="itk-stage run-spoofed">
          <div className="itk-stage__who"><StickerFace player={r.player} image={r.image ?? undefined} ground={solid(r.ground)} className="sticker--still" /></div>
          <Trail stops={r.stops} picks={picks} fakeIndex={fakeIndex} real={null} pending={pending} locked={locked} onPick={() => {}} />
        </section>
      </div>
    </div>
  );
}
