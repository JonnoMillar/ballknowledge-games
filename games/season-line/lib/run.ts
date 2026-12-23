import type { StoredDay } from './types';
import type { RunBoard } from './run-boards';

/**
 * Read the season: the daily run's own board a day (docs/daily-run.md,
 * section 2). The season, the whole line and the finish are given, over the
 * final table with a few clubs in it. The player names the club (three
 * guesses; a miss shows a squad player, then a bigger name, and fills in more
 * of the table), then picks its top scorer out of five (two goes).
 *
 * The boards are lib/run-boards.ts's. None is the run's and the daily's
 * within BOARD_GAP days of each other, either way.
 */
export const RUN_SL_START = '2026-11-13';
/** From this day the season is given and the boards come from the new pool. Days before keep the board they had. */
export const RUN_SL_GIVEN = '2026-12-24';
export const BOARD_GAP = 60;
/** The same club is not the run's board again within this many days. */
export const CLUB_GAP = 10;
/** Four days in five come from the newest ten seasons, the ones a 16 to 26 year old watched; the fifth goes further back. */
export const RECENT_SEASONS = 10;
const OLDER_EVERY = 5;
export const RUN_GUESSES = 3;
/** Club named on guess 1, 2, 3. */
export const CLUB_POINTS = [70, 50, 30] as const;
export const SCORER_PICKS = 2;
/** Top scorer on go 1, 2. A missed club still leaves these to win. */
export const SCORER_POINTS = [30, 15] as const;

/** A run day. `from` is left on the days before RUN_SL_GIVEN: the window they were played with. */
export interface RunSlDay { date: string; board: string; from?: number }

const dayMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const addDays = (d: string, n: number) => new Date(dayMs(d) + n * 86_400_000).toISOString().slice(0, 10);
const apart = (a: string, b: string) => Math.abs(Math.round((dayMs(b) - dayMs(a)) / 86_400_000));

function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/** True when `board` is on either schedule within BOARD_GAP days of `date`. */
export const clashes = (board: string, date: string, ...schedules: readonly (readonly { date: string; board: string }[])[]): boolean =>
  schedules.some((s) => s.some((d) => d.board === board && d.date !== date && apart(d.date, date) < BOARD_GAP));

/** What is wrong with one run day. Empty when it keeps every promise. */
export function problems(boards: readonly RunBoard[], day: RunSlDay, run: readonly RunSlDay[], daily: readonly StoredDay[]): string[] {
  const b = boards.find((x) => x.id === day.board);
  if (!b) return [`${day.date}: ${day.board} is not a run board`];
  if (day.date < RUN_SL_GIVEN) return [];
  const out: string[] = [];
  if (!b.pool) out.push(`${day.date}: ${day.board} is not in the pool`);
  if (clashes(day.board, day.date, run, daily)) out.push(`${day.date}: ${day.board} within ${BOARD_GAP} days on a schedule`);
  return out;
}

/**
 * The run schedule through `upTo`, keeping the days there. Each day takes
 * the board unseen longest (never seen first), of a club not used in the
 * last CLUB_GAP days, clear of both schedules, of the day's age (recent, or
 * one day in OLDER_EVERY older), and not the day before's difficulty where
 * there is a choice; ties fixed per date.
 */
export function extendRun(boards: readonly RunBoard[], run: readonly RunSlDay[], daily: readonly StoredDay[], upTo: string): RunSlDay[] {
  const pool = boards.filter((b) => b.pool);
  const byId = new Map(boards.map((b) => [b.id, b]));
  const recentFrom = Math.max(...pool.map((b) => b.start)) - RECENT_SEASONS + 1;
  const out = [...run];
  const lastSeen = new Map(out.map((d) => [d.board, d.date]));
  for (let date = out.length ? addDays(out[out.length - 1]!.date, 1) : RUN_SL_START; date <= upTo; date = addDays(date, 1)) {
    const clubs = new Set(out.slice(-CLUB_GAP).map((d) => d.board.split('|')[1]));
    const before = byId.get(out.at(-1)?.board ?? '')?.level;
    const older = (dayMs(date) / 86_400_000) % OLDER_EVERY === 0;
    const queue = pool
      .filter((b) => !clubs.has(b.club) && !clashes(b.id, date, out, daily))
      .sort((a, b) => Number((a.start < recentFrom) !== older) - Number((b.start < recentFrom) !== older)
        || (lastSeen.get(a.id) ?? '').localeCompare(lastSeen.get(b.id) ?? '')
        || Number(a.level === before) - Number(b.level === before) || hash(date + a.id) - hash(date + b.id));
    const pick = queue[0];
    if (!pick) throw new Error(`run season: no board fits ${date}`);
    out.push({ date, board: pick.id });
    lastSeen.set(pick.id, date);
  }
  return out;
}

const points = (table: readonly number[], at: number | null) => (at === null ? 0 : table[at - 1] ?? 0);

/** The task score, out of 100: the club on guess 1 to 3, plus the scorer on go 1 or 2. `clubOnly`: a past day with no scorer to pick, the club worth it all. */
export function runScore(clubAt: number | null, scorerAt: number | null, clubOnly = false): number {
  const club = points(CLUB_POINTS, clubAt);
  return clubOnly ? Math.round((club / CLUB_POINTS[0]) * 100) : club + points(SCORER_POINTS, scorerAt);
}
