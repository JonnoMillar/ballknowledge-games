import { matchName, MOLES_A_DAY, MOLE_TAPS } from '../../../../games/bluff/lib/run';
import { runMole } from '../../../../games/bluff/server';
import { judgePick as judgeRumour, loadDay as loadRumours } from '../../../../games/itk/server';
import { inHalf, SPOT, WIDTH, type Spot } from '../../../../games/pin/lib/pitch';
import { ring, RING_NAME } from '../../../../games/pin/lib/score';
import { boardView, judge as judgePin } from '../../../../games/pin/server';
import { RUN_ORDER_CATS, type RunCat } from '../../../../games/tunnel/lib/run';
import { trueOrder } from '../../../../games/tunnel/lib/rules';
import { runOrder } from '../../../../games/tunnel/run/server';
import { shortClubName } from '../../../../src/lib/club-names';
import { shortDate } from '../../../../src/lib/daily';
import { OUT_OF_TIME, type RecapLine, type RecapRound } from '../../../../src/lib/run/recap';
import { RUN_TASKS, type TaskId } from '../../../../src/lib/run/tasks';
import { stintFact } from './facts';

/** The builders for Check the rumours, Log the shot, Find the mole and Line them up. `kept` is whatever the browser stored: any shape. */
export const itemsOf = (id: TaskId) => RUN_TASKS.find((t) => t.id === id)!.items;
export const list = (x: unknown): unknown[] | null => (Array.isArray(x) ? x : null);
export const field = (x: unknown, k: string): unknown => (x && typeof x === 'object' ? (x as Record<string, unknown>)[k] : undefined);

/** `kept`: per career, the picks as { index }, -1 when the clock ran out. */
export async function spoofedRounds(date: string, kept: unknown): Promise<RecapRound[]> {
  const day = await loadRumours(date);
  if (!day) return [];
  const mine = list(kept);
  return (await Promise.all(day.rounds.slice(0, itemsOf('spoofed')).map(async (r, i): Promise<RecapRound | null> => {
    const v = await judgeRumour(date, i, -1, true);
    const fake = v && v.fakeIndex !== null ? r.stops[v.fakeIndex] : undefined;
    if (!v || !fake) return null;
    const picks = list(mine?.[i])?.map((p) => field(p, 'index')).filter((n): n is number => Number.isInteger(n));
    const you = picks?.length
      ? picks.flatMap((n): RecapLine[] => (r.stops[n] ? [{ text: shortClubName(r.stops[n]!.name), ok: n === v.fakeIndex }] : []))
      : null;
    if (you && picks!.includes(-1)) you.push(OUT_OF_TIME);
    return {
      title: r.player.name,
      you: you?.length ? you : null,
      label: 'Never happened',
      answer: [{ text: `${shortClubName(fake.name)}, ${fake.year}` }],
      fact: await stintFact(r.player.id, v.real ? { id: v.real.clubId, name: v.real.name } : null),
    };
  }))).filter((r) => r !== null);
}

/** `kept`: per goal, { pin } in metres, null when the clock ran out. */
export async function pinRounds(date: string, kept: unknown): Promise<RecapRound[]> {
  const board = boardView(`run:${date}`), mine = list(kept);
  return (board?.goals ?? []).flatMap((g, i): RecapRound[] => {
    const t = mine?.[i], p = field(t, 'pin') as Spot | null | undefined;
    const pin = p && Number.isFinite(p.x) && Number.isFinite(p.y) && inHalf(p) ? { x: p.x, y: p.y } : null;
    const a = judgePin({ board: board!.id, goal: g.slug, pin: pin ?? SPOT });
    if (!a) return [];
    const wide = a.at.x - WIDTH / 2;
    return [{
      title: g.scorer,
      sub: `${g.match}, ${shortDate(g.date)} ${g.date.slice(0, 4)}`,
      you: pin ? [{ text: `${a.distance.toFixed(1)} m off`, note: RING_NAME[ring(a.distance)] }] : t ? [OUT_OF_TIME] : null,
      label: 'Struck from',
      answer: [{ text: `${a.at.y.toFixed(1)} m out`, note: Math.abs(wide) < 1.5 ? 'Central' : `${Math.abs(wide).toFixed(0)} m ${wide < 0 ? 'left' : 'right'}` }],
      fact: chance(a.xg),
      spot: { at: a.at, pin },
    }];
  });
}
/** The shot's xG in words: how often one like it goes in. */
const chance = (xg: number): string | undefined =>
  !(xg > 0) ? undefined : xg >= 0.4 ? `Shots like it go in ${Math.round(xg * 100)}% of the time.` : `About 1 in ${Math.round(1 / xg)} shots like it go in.`;

/** `kept`: { xis: [{ taps: [line, place][], out? }] }. Records from before two XIs a day have no `xis`. */
export async function moleRounds(date: string, kept: unknown): Promise<RecapRound[]> {
  const xis = list(field(kept, 'xis'));
  return Array.from({ length: MOLES_A_DAY }, (_, n) => n).flatMap((n): RecapRound[] => {
    const x = xis?.[n], taps = list(field(x, 'taps'));
    const v = (taps && runMole(date, n, taps, true)) || runMole(date, n, [], true);
    if (!v?.reveal) return [];
    const you: RecapLine[] = v.taps.map((t) => ({ text: v.lines[t.at[0]]![t.at[1]]!, ok: t.right }));
    if (taps && field(x, 'out') === true && v.taps.length < MOLE_TAPS && !v.taps.some((t) => t.right)) you.push(OUT_OF_TIME);
    return [{
      title: `${v.team} v ${v.opponent}`,
      sub: matchName({ comp: v.comp, date: v.played }),
      you: you.length ? you : null,
      label: 'The mole',
      answer: [{ text: v.reveal.fake }],
      fact: `${v.reveal.real} started.${v.score ? ` It finished ${v.score}.` : ''}`,
    }];
  });
}

const LINE: Record<RunCat, string> = { age: 'Youngest first', height: 'Shortest first' };

/** `kept`: { lines: number[][] }, each a line of places in the walk-out order. */
export async function orderRounds(date: string, kept: unknown): Promise<RecapRound[]> {
  const lines = list(field(kept, 'lines')) ?? [];
  const blank = [0, 1, 2, 3, 4];
  const read = lines.length ? await runOrder(date, RUN_ORDER_CATS.map((_, i) => lines[i] ?? blank)) : null;
  const mine = read ? lines : []; // lines that do not read are as good as not kept
  const v = read ?? await runOrder(date, RUN_ORDER_CATS.map(() => blank));
  if (!v) return [];
  const name = (p: number) => v.players[p]!.name;
  return RUN_ORDER_CATS.map((cat, i): RecapRound => {
    const values = v.values[i]!, truth = trueOrder(values), line = mine[i] as number[] | undefined;
    const low = truth[0]!, high = truth.at(-1)!;
    const born = (p: number) => new Date(-values[p]! * 86_400_000).getUTCFullYear();
    return {
      title: LINE[cat],
      sub: shortClubName(v.club.name),
      you: line ? line.map((p, k) => ({ text: name(p), ok: truth[k] === p })) : null,
      answer: truth.map((p) => ({ text: name(p), note: cat === 'age' ? String(born(p)) : `${values[p]} cm` })),
      fact: cat === 'age'
        ? `${name(high)} is ${Math.floor((values[high]! - values[low]!) / 365.25)} years older than ${name(low)}.`
        : `${name(high)} is ${values[high]! - values[low]!} cm taller than ${name(low)}.`,
    };
  });
}
