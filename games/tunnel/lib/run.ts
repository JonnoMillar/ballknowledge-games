import { seeded } from '../../../src/lib/seeded';
import { RULES, valuesOf, type World } from './day';
import { apart, CATEGORIES, fair, SIZE, trueOrder, type Category } from './rules';

/**
 * Line them up: the daily run's own five a day (docs/daily-run.md, section
 * 15). Pecking Order's daily is not live (its six-category rollout waits on
 * Instagram coverage), so the run has its own schedule, like Log the shot
 * and Find the mole, built on Pecking Order's rules: five who played for one
 * club, put in order by age, then by height.
 *
 * Rules, each a named constant or Pecking Order's own:
 * - five players of one club (RULES.minApps league games there, its world);
 * - born from RUN_ORDER_BORN on (the 16 to 26s know these players);
 * - age and height each fair (no ties, neighbours a year and 3 cm apart);
 * - the walk-out line, the age line and the height line all apart, so no
 *   line hands over the next;
 * - no player back within RULES.playerGap days, no club within RULES.clubGap;
 * - from RUN_ORDER_PHOTO_FROM, all five have one of our checked photos, so
 *   no well-known face is a silhouette (Jonno, 2026-11-16: Lamela and
 *   Ndombele as blanks read as sloppy). `photos` is passed in, not imported,
 *   so the page never carries the portrait list.
 * - from RUN_ORDER_ALL_FROM (Jonno, 2026-12-24: "bring back the other
 *   categories") a day is two of CATEGORIES, kept on the day as `cats`: the
 *   two longest unused that fit, so all five come round and no category is
 *   there two days running unless nothing else fits.
 * When Pecking Order's daily goes live it must keep clear of these players,
 * as Season line's daily keeps clear of the run's boards.
 */
export const RUN_ORDER_START = '2026-11-13';
export const RUN_ORDER_BORN = '1985-01-01';
export const RUN_ORDER_CATS = ['age', 'height'] as const;
export const RUN_ORDER_PHOTO_FROM = '2026-11-17';
export const RUN_ORDER_ALL_FROM = '2026-12-25';
export type RunCat = (typeof CATEGORIES)[number];
type Pair = readonly [RunCat, RunCat];
const TRIES = 400;

/** A run day: the club, the five in walk-out order, its two categories (age and height when it does not say), and each line's values (age as days since 1970, negated: the youngest is least). */
export interface RunOrderDay { date: string; club: string; players: string[]; cats?: Pair; values: Partial<Record<RunCat, number[]>> }
/** The day's categories, in the order they are played. */
export const catsOf = (day: Pick<RunOrderDay, 'cats'>): Pair => day.cats ?? RUN_ORDER_CATS;

const dayMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const addDays = (d: string, n: number) => new Date(dayMs(d) + n * 86_400_000).toISOString().slice(0, 10);
const between = (a: string, b: string) => Math.round((dayMs(b) - dayMs(a)) / 86_400_000);
const bornFrom = Math.round(dayMs(RUN_ORDER_BORN) / 86_400_000);

const linesOf = (day: RunOrderDay) => [day.players.map((_, i) => i), ...catsOf(day).map((c) => trueOrder(day.values[c]!))];

/** Every pair of categories, the longest unused first; ties by the day's own draw. The easier one is played first (CATEGORIES runs easy to hard). */
function pairsFor(before: readonly RunOrderDay[], rand: () => number): Pair[] {
  const last = (c: Category) => before.reduce((at, d, i) => ((catsOf(d) as readonly Category[]).includes(c) ? i : at), -1);
  const pairs: { p: Pair; k: number; r: number }[] = [];
  CATEGORIES.forEach((a, i) => CATEGORIES.slice(i + 1).forEach((b) => pairs.push({ p: [a, b], k: Math.max(last(a), last(b)) * 1000 + Math.min(last(a), last(b)), r: rand() })));
  return pairs.sort((x, y) => x.k - y.k || x.r - y.r).map((x) => x.p);
}

/** What is wrong with one day, given the days before it. Empty when it keeps every promise. */
export function problems(world: World, day: RunOrderDay, before: readonly RunOrderDay[], photos?: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (photos && day.date >= RUN_ORDER_PHOTO_FROM) for (const id of day.players) if (!photos.has(id)) out.push(`${day.date}: ${id} has no checked photo`);
  const ps = day.players.map((id) => world.byId.get(id));
  if (day.players.length !== SIZE || new Set(day.players).size !== SIZE) out.push(`${day.date}: not five players`);
  if (ps.some((p) => !p)) return [...out, `${day.date}: unknown player`];
  if (ps.some((p) => (p!.apps.get(day.club) ?? 0) < RULES.minApps)) out.push(`${day.date}: not all five played for ${day.club}`);
  if (ps.some((p) => p!.born < bornFrom)) out.push(`${day.date}: born before ${RUN_ORDER_BORN}`);
  const cats = catsOf(day);
  if (cats[0] === cats[1] || cats.some((c) => !CATEGORIES.includes(c)) || (day.date < RUN_ORDER_ALL_FROM && day.cats)) return [...out, `${day.date}: not two categories`];
  if (cats.some((c) => day.values[c]?.length !== SIZE)) return [...out, `${day.date}: values missing`];
  // Games, goals and clubs move on after a day is set; what a player was born with does not.
  if (day.values.age?.some((v, i) => v !== -ps[i]!.born) || day.values.height?.some((v, i) => v !== ps[i]!.cm)) out.push(`${day.date}: values out of step`);
  for (const c of cats) if (!fair(c, day.values[c]!)) out.push(`${day.date}: ${c} not fair`);
  const [walk, first, second] = linesOf(day);
  if (!apart(walk!, first!) || !apart(first!, second!) || !apart(walk!, second!, false)) out.push(`${day.date}: lines too close`);
  for (const d of before) {
    const ago = between(d.date, day.date);
    if (ago < RULES.playerGap) for (const p of day.players) if (d.players.includes(p)) out.push(`${day.date}: ${p} back within ${RULES.playerGap} days`);
    if (ago < RULES.clubGap && d.club === day.club) out.push(`${day.date}: ${day.club} back within ${RULES.clubGap} days`);
  }
  return out;
}

/** One day: clubs in a seeded order (bigger ones more often), five of its players drawn until every rule holds. Throws if none does. */
export function composeDay(world: World, date: string, before: readonly RunOrderDay[], photos?: ReadonlySet<string>): RunOrderDay {
  const rand = seeded(`run-order:${date}`);
  const cooling = new Set(before.filter((d) => between(d.date, date) < RULES.playerGap).flatMap((d) => d.players));
  const cool = new Set(before.filter((d) => between(d.date, date) < RULES.clubGap).map((d) => d.club));
  const clubs = [...world.clubs.keys()].sort()
    .map((c) => [c, rand() ** (1 / world.clubs.get(c)!.length)] as const)
    .sort((a, b) => b[1] - a[1]).map(([c]) => c)
    .filter((c) => !cool.has(c));
  for (const cats of date >= RUN_ORDER_ALL_FROM ? pairsFor(before, rand) : [undefined]) for (const club of clubs) {
    const members = world.clubs.get(club)!.filter((id) => !cooling.has(id) && world.byId.get(id)!.born >= bornFrom && (!photos || date < RUN_ORDER_PHOTO_FROM || photos.has(id)));
    if (members.length < SIZE) continue;
    for (let t = 0; t < TRIES; t++) {
      const pick = [...members];
      for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pick[i], pick[j]] = [pick[j]!, pick[i]!]; }
      const players = pick.slice(0, SIZE);
      const all = valuesOf(world, club, players);
      const [a, b] = cats ?? RUN_ORDER_CATS;
      const day: RunOrderDay = { date, club, players, ...(cats ? { cats } : {}), values: { [a]: all[a], [b]: all[b] } };
      if (problems(world, day, before, photos).length === 0) return day;
    }
  }
  throw new Error(`run order: no five fit ${date}`);
}

/** The schedule from RUN_ORDER_START through `through`, keeping the days already there. */
export function extend(world: World, days: readonly RunOrderDay[], through: string, photos?: ReadonlySet<string>): RunOrderDay[] {
  const out = [...days];
  for (let d = out.length ? addDays(out[out.length - 1]!.date, 1) : RUN_ORDER_START; d <= through; d = addDays(d, 1)) out.push(composeDay(world, d, out, photos));
  return out;
}
