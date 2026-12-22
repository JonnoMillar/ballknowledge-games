import { drama, type Story } from './drama';
import { rivals } from './table';
import type { StoredData } from './types';
import { parseTopScorer, type TopScorer } from './wiki';

/**
 * The boards of the daily run's Read the season, worked out from the stored
 * seasons and the players' careers (never by hand). The season is given, so
 * any line that says something will do: a story (lib/drama.ts), a top four
 * finish or a relegation. Each board carries its two clues, the five names
 * the top scorer hides among, and how hard it is.
 */
export type Level = 'Easy' | 'Medium' | 'Hard';
export const LEVELS: readonly Level[] = ['Easy', 'Medium', 'Hard'];

export interface RunBoard {
  /** "2015-16|Leicester". Server-only: it is the answer. */
  id: string;
  season: string;
  start: number;
  club: string;
  /** In the schedule's pool. False: only here because a past day used it. */
  pool: boolean;
  level: Level;
  /** The club whose line ran closest: the first clue. */
  rival: string;
  /** The best known regular who is not one of the five: the second clue. */
  squad: string;
  /** The name to pick, and the four he hides among. None on a past day's board that could not be filled: it asks for the club alone. */
  scorer: string;
  others: string[];
  top: TopScorer;
}

/** One player's time at a club. */
export interface Spell {
  id: string; name: string; from: number; to: number | null; apps: number | null; goals: number | null;
  positions: readonly string[];
  /** Wikipedia views: how well known he is today. */
  views: number;
  /** The year his senior career began, anywhere. */
  began: number;
  /** Loans away from the club (years). */
  loans: readonly { from: number; to: number | null }[];
}

/** The pool goes back this many seasons from the newest: the players are 16 to 26. It moves on by itself. */
export const RUN_SEASONS = 16;
export const OTHERS = 4;
/** A top scorer on fewer is nobody's memory. */
const MIN_GOALS = 6;
/** League games a season, on average, to count as a regular. */
const REGULAR = 12;
/** League goals per 38 games that make a midfielder a fair guess. A forward always is. */
const SCORES = 3;
/** A forward on fewer is a wrong position in the data, or no one's guess. */
const FWD_SCORES = 1.5;
/** Seasons since his career began: a club's own youngsters are on its books a year or two before they play. */
const SETTLED = 2;
/** Below this many views nobody would pick the name: it would pad the five, not fill it. */
const KNOWN = 60_000;

/** On the books but left out of the squad all season: checked against the Fantasy Premier League archive, which the careers cannot show. */
const LEFT_OUT = new Set(['2021|Gylfi Sigurðsson']);

export const plain = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, '');
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/** On the club's books from the end of `start`'s year into the next one, so in that season's squad; never out on loan near it. */
export const inSquad = (s: Spell, start: number) =>
  s.from <= start && (s.to ?? Infinity) >= start + 1 && !s.loans.some((l) => l.from <= start + 1 && (l.to ?? Infinity) >= start);

const years = (s: Spell, now: number) => Math.max(1, (s.to ?? now) - s.from);
const rate = (s: Spell) => (s.apps ? ((s.goals ?? 0) / s.apps) * 38 : 0);

/** Who the top scorer hides among, and the squad clue. Null when the season cannot be filled fairly. */
export function five(spells: readonly Spell[], start: number, top: TopScorer, now: number): { scorer: string; others: string[]; squad: string } | null {
  // Every top scorer has to be found in the careers: a name we cannot place might also be one of the others, spelt another way.
  const tops = top.names.map((n) => spells.find((s) => fold(plain(s.name)) === fold(n) && s.from <= start + 1 && (s.to ?? Infinity) >= start));
  if (tops.some((t) => !t)) return null;
  const best = [...tops].sort((a, b) => b!.views - a!.views)[0]!;
  const out = new Set(tops.map((t) => t!.id));
  const squad = [...new Map(spells.filter((s) => !out.has(s.id) && inSquad(s, start) && !LEFT_OUT.has(`${start}|${plain(s.name)}`) && start - s.began >= SETTLED && s.apps !== null && s.apps / years(s, now) >= REGULAR && s.views >= KNOWN).map((s) => [s.id, s])).values()];
  const fair = squad.filter((s) => (s.positions.includes('FWD') && rate(s) >= FWD_SCORES) || (s.positions.includes('MID') && !s.positions.includes('DEF') && rate(s) >= SCORES))
    // The likeliest to have been top scorer, on goals first and then on name.
    .sort((a, b) => rate(b) + Math.log10(b.views) * 2 - rate(a) - Math.log10(a.views) * 2 || a.id.localeCompare(b.id));
  const others = fair.slice(0, OTHERS);
  const names = new Set([best, ...others].map((s) => plain(s.name)));
  const clue = squad.filter((s) => !others.includes(s) && !names.has(plain(s.name))).sort((a, b) => b.views - a.views || a.id.localeCompare(b.id))[0];
  if (!clue || others.length < OTHERS || names.size !== OTHERS + 1) return null;
  return { scorer: plain(best.name), others: others.map((s) => plain(s.name)), squad: plain(clue.name) };
}

/** Where a value sits among the rest, 0 to 1. */
const rank = (xs: readonly number[], x: number) => xs.filter((y) => y < x).length / Math.max(1, xs.length - 1);
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** How much a line says once the season is known: champions say it all, a flat 11th says nothing. 0 to 1. */
export function telling(line: readonly number[], teams: number, stories: readonly Story[]): number {
  const end = line.at(-1)!;
  if (end === 1) return 1;
  const place = end <= 4 ? 0.7 : end > teams - 3 ? 0.5 : 0.15;
  return Math.min(0.95, place + 0.15 * stories.length);
}

/** What makes a board easy, and how much each counts: the side's names, the scorer's, the line, and how recent it is. */
const WEIGHT = { side: 0.35, scorer: 0.2, line: 0.25, recent: 0.2 };

/**
 * Every board the run can use, plus `keep`: ids past days used, which must
 * still open. Levels are thirds of the pool, so they rebalance themselves.
 */
export function runBoards(data: Pick<StoredData, 'seasons' | 'boards'>, spells: ReadonlyMap<string, readonly Spell[]>, keep: ReadonlySet<string> = new Set()): RunBoard[] {
  const newest = data.seasons.at(-1)!.start, now = newest + 1;
  const finals = new Map<string, number[]>();
  for (const s of data.seasons) for (const [c, l] of Object.entries(s.table)) (finals.get(c) ?? finals.set(c, []).get(c)!).push(l.at(-1)!);
  const usual = (c: string) => { const a = [...finals.get(c)!].sort((x, y) => x - y); return a.length >= 3 ? a[Math.floor(a.length / 2)]! : null; };

  const stored = new Map(data.boards.map((b) => [b.id, b]));
  const made: { b: Omit<RunBoard, 'level'>; side: number; scorer: number; line: number; recent: number }[] = [];
  for (const s of data.seasons) for (const [club, line] of Object.entries(s.table)) {
    const id = `${s.id}|${club}`, teams = Object.keys(s.table).length, end = line.at(-1)!;
    const { stories } = drama(line, teams, usual(club));
    const at = spells.get(club) ?? [];
    const top = parseTopScorer(s.top[club] ?? null);
    if (!top) continue;
    const full = five(at, s.start, top, now);
    const pool = full !== null && s.start > newest - RUN_SEASONS && (stories.length > 0 || end <= 4 || end > teams - 3)
      && top.names.length <= 2 && top.goals >= MIN_GOALS;
    if (!pool && !keep.has(id)) continue;
    // A past day whose five cannot be filled keeps the clue it was played with, and asks for the club alone.
    const f = full ?? { scorer: top.names[0]!, others: [], squad: stored.get(id)?.squad.find((n) => !top.names.includes(n)) ?? '' };
    const known = at.filter((x) => inSquad(x, s.start)).map((x) => Math.log10(Math.max(1, x.views))).sort((a, b) => b - a).slice(0, 8);
    const scorer = at.find((x) => plain(x.name) === f.scorer);
    made.push({
      b: { id, season: s.id, start: s.start, club, pool, rival: rivals(s.table, club)[0]!, ...f, top },
      side: mean(known), scorer: Math.log10(Math.max(1, scorer?.views ?? 1)), line: telling(line, teams, stories), recent: (s.start - (newest - RUN_SEASONS + 1)) / (RUN_SEASONS - 1),
    });
  }
  const pool = made.filter((m) => m.b.pool);
  const [sides, scorers] = [pool.map((m) => m.side), pool.map((m) => m.scorer)];
  const ease = (m: (typeof made)[number]) =>
    WEIGHT.side * rank(sides, m.side) + WEIGHT.scorer * rank(scorers, m.scorer) + WEIGHT.line * m.line + WEIGHT.recent * Math.max(0, m.recent);
  const all = pool.map(ease);
  return made.map((m) => {
    const r = rank(all, ease(m));
    return { ...m.b, level: (r >= 2 / 3 ? 'Easy' : r >= 1 / 3 ? 'Medium' : 'Hard') as Level };
  }).sort((a, b) => a.id.localeCompare(b.id));
}
