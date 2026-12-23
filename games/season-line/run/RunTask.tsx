'use client';
import { useEffect, useState, type ReactNode } from 'react';
import RunClock from '../../../components/run/RunClock';
import { loadItems, saveItems } from '../../../src/lib/run/progress';
import { SEASON_PICK_MS, type RunTaskProps } from '../../../src/lib/run/tasks';
import Chart from '../components/Chart';
import { Clue, Crest } from '../components/Clue';
import Level from '../components/Level';
import Table from '../components/Table';
import { INK, seasonLabel } from '../lib/clubs';
import { ord } from '../lib/fact';
import { RUN_GUESSES, runScore, SCORER_PICKS } from '../lib/run';
import type { RunSeasonView } from '../server';

/**
 * Read the season: the run's own board a day (games/season-line/data/run.json).
 * The season, the whole line and the finish are given. Name the club in three
 * guesses (a miss earns a squad player, then a bigger name, and fills in more
 * of the final table), then pick its top scorer out of five in two goes. A clock a guess, a shorter one
 * for each go at the scorer. The standalone daily is untouched.
 *
 * What the player did is kept in the run's record: `clubs` are the club
 * guesses ('' when the clock ran out), `scorers` the goes at the scorer
 * (null when it ran out). Posting it back returns the whole board, for a report.
 */
export interface SeasonState { clubs: string[]; scorers?: (string | null)[] }
/** Days played before 2026-12-24 picked the season instead (`seasons`, before that one `season`): they open finished. */
type Saved = SeasonState & { season?: number | null; seasons?: (number | null)[] };
const isOld = (s: Saved) => !s.scorers && (s.seasons !== undefined || s.season !== undefined);

const post = (date: string, s: SeasonState, closed: boolean) => fetch('/api/season-line/run', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date, clubs: s.clubs, scorers: s.scorers, closed }),
}).then((r) => (r.ok ? (r.json() as Promise<RunSeasonView>) : null), () => null);

export default function SeasonRunTask({ date, def, next, onDone }: RunTaskProps) {
  const [state, setState] = useState<Saved>(() => {
    const s = loadItems<Saved>(date, 'season');
    return Array.isArray(s?.clubs) ? s : { clubs: [] };
  });
  const [view, setView] = useState<RunSeasonView | null | undefined>(undefined);
  const [club, setClub] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { void post(date, state, isOld(state)).then(setView); }, [date]);

  if (view === undefined) return null;
  if (view === null) {
    return (
      <div className="run-task run-task--missing">
        <p>No season today.</p>
        <button type="button" className="lobby-play" onClick={() => onDone({ score: 0 })}>{next}</button>
      </div>
    );
  }

  async function send(s: SeasonState) {
    if (busy) return;
    setBusy(true);
    const v = await post(date, s, false);
    setBusy(false);
    if (!v) return;
    saveItems(date, 'season', s);
    setState(s);
    setView(v);
    setClub('');
  }

  const v = view;
  const scorers = state.scorers ?? [];

  function finish() {
    const a = v.answer!;
    const score = runScore(v.clubAt, a.at, a.clubOnly);
    onDone({ score, ...(score === 100 ? { find: `First guess: ${v.club!.name} ${seasonLabel(v.start)}`, findScore: 100 } : {}) });
  }

  const clock = v.club === null
    ? <RunClock key={`c${state.clubs.length}`} ms={def.clockMs} running={!busy} onEnd={() => void send({ clubs: [...state.clubs, club] })} />
    : v.answer === null
      ? <RunClock key={`s${v.picks.length}`} ms={SEASON_PICK_MS} running={!busy} onEnd={() => void send({ clubs: state.clubs, scorers: [...scorers, null] })} />
      : <RunClock key="end" ms={SEASON_PICK_MS} running={false} onEnd={() => {}} />;
  return (
    <Board v={v} clock={clock} club={club} busy={busy} next={next} onClub={setClub}
      onGuess={() => { if (club) void send({ clubs: [...state.clubs, club] }); }}
      onScorer={(n) => void send({ clubs: state.clubs, scorers: [...scorers, n] })} onFinish={finish} />
  );
}

const goes = (n: number) => (n === 1 ? 'One left.' : `${n} left.`);
const surname = (n: string) => n.split(' ').slice(1).join(' ') || n;

/** The board as drawn: the season, the chart, the clues, the ask (the run's state lives in SeasonRunTask; the journey's skins preview draws it on its own). */
export function Board({ v, clock, club, busy, next, onClub, onGuess, onScorer, onFinish }: {
  v: RunSeasonView; clock: ReactNode; club: string; busy: boolean; next: string;
  onClub: (c: string) => void; onGuess: () => void; onScorer: (name: string) => void; onFinish: () => void;
}) {
  const me = { q: v.club?.q ?? null, colour: v.club?.colour ?? INK, name: v.club?.name, mark: String(v.finish) };
  const tried = new Set(v.guesses.filter((g) => !g.right).map((g) => g.club));
  const placed = new Set(v.table.flatMap((c) => (c ? [c.club] : [])));
  const missed = new Set(v.picks.filter((p) => !p.right).map((p) => p.picked));
  const last = v.guesses.at(-1), lastPick = v.picks.at(-1);
  const chosen = v.clubs.find((c) => c.club === club);
  const step = v.answer ? 'end' : v.club ? 'scorer' : 'club';

  return (
    <div className="sl run-task run-season">
      {clock}
      <div className="sl-play run-season__grid">
        <header className="run-season__given">
          <b className="run-season__year display">{seasonLabel(v.start)}</b>
          <Level level={v.level} />
        </header>
        <section className="sl-card sl-chartcard" aria-label="The season">
          <img className="sl-lion" src="/season-line/pl-lion.png" alt="Premier League" width={27} height={34} />
          <Chart games={v.games} teams={v.teams} line={v.line} me={me} />
        </section>
        <Table v={v} />
        <div className="sl-side">
          <ul className="sl-clues" aria-label="Clues">
            <Clue kind="squad" label="Squad player" name={v.squad[0] ?? null} />
            <Clue kind="squad" label="Bigger name" name={v.squad[1] ?? null} />
          </ul>
          <section className={`sl-card sl-guesses is-${step}`}>
            {step === 'club' ? (
              <form key="club" className="run-season__step" onSubmit={(e) => { e.preventDefault(); onGuess(); }}>
                <p className="run-season__ask" aria-live="polite">
                  {!last ? `Who finished ${ord(v.finish)}?` : `${last.name ? `Not ${last.club}.` : 'Out of time.'} ${goes(RUN_GUESSES - v.guesses.length)}`}
                </p>
                <div className="run-season__clubs" role="radiogroup" aria-label="Clubs">
                  {v.clubs.map((c) => {
                    const no = tried.has(c.club), out = placed.has(c.club);
                    return (
                      <button key={c.club} type="button" role="radio" aria-checked={club === c.club} title={c.name} data-club={c.club}
                        aria-label={no ? `${c.name}, wrong` : out ? `${c.name}, in the table` : c.name} disabled={busy || out}
                        className={`run-season__club${club === c.club ? ' is-picked' : ''}${no ? ' is-wrong' : ''}${out ? ' is-placed' : ''}`} onClick={() => onClub(c.club)}>
                        <Crest q={c.q} size={34} />
                      </button>
                    );
                  })}
                </div>
                <button type="submit" className="lobby-play" disabled={!club || busy}>{chosen ? `Guess ${chosen.club}` : 'Pick a club'}</button>
              </form>
            ) : step === 'scorer' ? (
              <div key="scorer" className="run-season__step">
                <span className="sl-locked"><Crest q={v.club!.q} size={28} /><span>{v.club!.name}</span><Tick ok={v.clubAt !== null} /></span>
                <p className="run-season__ask" aria-live="polite">
                  {!lastPick ? 'Who was their top scorer?' : `${lastPick.picked ? `Not ${surname(lastPick.picked)}.` : 'Out of time.'} ${goes(SCORER_PICKS - v.picks.length)}`}
                </p>
                <div className="run-season__five">
                  {v.five.map((n) => (
                    <button key={n} type="button" className={missed.has(n) ? 'is-wrong' : ''} aria-label={missed.has(n) ? `${n}, wrong` : n} disabled={busy || missed.has(n)} onClick={() => onScorer(n)}>{n}</button>
                  ))}
                </div>
              </div>
            ) : (
              <div key="end" className="run-season__step run-season__end">
                <div className="sl-answer">
                  <Crest q={v.club!.q} size={48} />
                  <div>
                    <p className="sl-answer__name display">{v.club!.name}</p>
                    <p className="run-season__scorer">{v.answer!.names.join(' & ')}<span>{v.answer!.goals} league goals{v.answer!.names.length > 1 ? ' each' : ''}</span></p>
                  </div>
                </div>
                <p className="run-season__fact">{v.answer!.fact}</p>
                <ul className="run-season__marks">
                  <li><Tick ok={v.clubAt !== null} />{v.clubAt === null ? 'Club missed' : v.clubAt === 1 ? 'Club first guess' : `Club on guess ${v.clubAt}`}</li>
                  {v.answer!.clubOnly || !v.picks.length ? null
                    : <li><Tick ok={v.answer!.at !== null} />{v.answer!.at === null ? 'Top scorer missed' : v.answer!.at === 1 ? 'Top scorer first go' : 'Top scorer second go'}</li>}
                </ul>
                <button type="button" className="lobby-play" onClick={onFinish}>{next}</button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

const Tick = ({ ok }: { ok: boolean }) => <b className={`run-season__tick${ok ? ' is-ok' : ''}`} aria-hidden>{ok ? '✓' : '✕'}</b>;
