import sidesJson from '../../../../games/bluff/data/sides.json';
import { matchName, MOLES_A_DAY, MOLE_TAPS } from '../../../../games/bluff/lib/run';
import type { Side } from '../../../../games/bluff/lib/types';
import { runMole } from '../../../../games/bluff/server';
import { judgePick as judgeRumour, loadDay as loadRumours } from '../../../../games/itk/server';
import { inHalf, SPOT } from '../../../../games/pin/lib/pitch';
import { boardView, judge as judgePin } from '../../../../games/pin/server';
import type { RunCat } from '../../../../games/tunnel/lib/run';
import { trueOrder } from '../../../../games/tunnel/lib/rules';
import { shown } from '../../../../games/tunnel/lib/words';
import { runOrder } from '../../../../games/tunnel/run/server';
import type { MoleRound, OrderRound, RumoursRound, ShotRound, Spot } from '../../../../src/lib/run/recap';
import { RUN_TASKS, type TaskId } from '../../../../src/lib/run/tasks';
import { loadData } from '../../../../src/server/board';
import { clubTeam, facedByName, faceOf, teamByName } from './pictures';

/** The builders for Check the rumours, Log the shot, Find the mole and Line them up. `kept` is whatever the browser stored: any shape. */
export const itemsOf = (id: TaskId) => RUN_TASKS.find((t) => t.id === id)!.items;
export const list = (x: unknown): unknown[] | null => (Array.isArray(x) ? x : null);
export const field = (x: unknown, k: string): unknown => (x && typeof x === 'object' ? (x as Record<string, unknown>)[k] : undefined);

/** `kept`: per career, the picks as { index }, -1 when the clock ran out. */
export async function spoofedRounds(date: string, kept: unknown): Promise<RumoursRound[]> {
  const [day, { byId }] = await Promise.all([loadRumours(date), loadData()]);
  if (!day) return [];
  const mine = list(kept);
  return (await Promise.all(day.rounds.slice(0, itemsOf('spoofed')).map(async (r, i): Promise<RumoursRound | null> => {
    const v = await judgeRumour(date, i, -1, true);
    if (!v || v.fakeIndex === null || !r.stops[v.fakeIndex]) return null;
    const all = list(mine?.[i])?.map((p) => field(p, 'index')) ?? [];
    const picks = all.filter((n): n is number => typeof n === 'number' && r.stops[n] !== undefined), out = all.includes(-1);
    return {
      kind: 'rumours', kept: picks.length > 0 || out, out,
      player: { ...(await faceOf(byId.get(r.player.id), r.player.name)), ...(r.shirt ? { shirt: r.shirt } : {}) },
      stops: await Promise.all(r.stops.map(async (s) => ({ team: await clubTeam(s.clubId), year: s.year, loan: s.loan }))),
      fake: v.fakeIndex, picks,
      real: v.real ? await clubTeam(v.real.clubId) : null,
    };
  }))).filter((r) => r !== null);
}

/** `kept`: per goal, { pin } in metres, null when the clock ran out. */
export async function pinRounds(date: string, kept: unknown): Promise<ShotRound[]> {
  const board = boardView(`run:${date}`), mine = list(kept);
  return (await Promise.all((board?.goals ?? []).map(async (g, i): Promise<ShotRound | null> => {
    const t = mine?.[i], p = field(t, 'pin') as Spot | null | undefined;
    const pin = p && Number.isFinite(p.x) && Number.isFinite(p.y) && inHalf(p) ? { x: p.x, y: p.y } : null;
    const a = judgePin({ board: board!.id, goal: g.slug, pin: pin ?? SPOT }), out = p === null;
    return a && {
      kind: 'shot', kept: pin !== null || out, out,
      scorer: await facedByName(g.scorer), teams: await Promise.all(g.match.split(' v ').map(teamByName)), year: g.date.slice(0, 4),
      at: { x: a.at.x, y: a.at.y }, pin, off: pin ? a.distance : null,
    };
  }))).filter((r) => r !== null);
}

/** `kept`: { xis: [{ taps: [line, place][], out? }] }. Records from before two XIs a day have no `xis`. */
export async function moleRounds(date: string, kept: unknown): Promise<MoleRound[]> {
  const { byId } = await loadData(), xis = list(field(kept, 'xis'));
  return (await Promise.all(Array.from({ length: MOLES_A_DAY }, async (_, n): Promise<MoleRound | null> => {
    const x = xis?.[n], taps = list(field(x, 'taps'));
    const mine = taps && runMole(date, n, taps, true), v = mine || runMole(date, n, [], true);
    // The game's view is names only, so nothing gives its mole away; the sheet has who they are.
    const side = v && (sidesJson as Side[]).find((s) => s.team === v.team && s.opponent === v.opponent && s.date === v.played);
    if (!v?.reveal || !side) return null;
    const { at, fake, real } = v.reveal, team = await teamByName(v.team);
    const ground = team.club ? team.colour : undefined;
    const face = (s: { id: string | null; name: string }) => faceOf(byId.get(s.id ?? ''), s.name, ground);
    const mole = Object.values(side.help).flat().find((p) => p?.name === fake);
    const out = !!mine && field(x, 'out') === true && v.taps.length < MOLE_TAPS && !v.taps.some((t) => t.right);
    return {
      kind: 'mole', kept: !!mine && (v.taps.length > 0 || out), out,
      team, opponent: await teamByName(v.opponent), score: v.score, match: matchName({ comp: v.comp, date: v.played }),
      lines: await Promise.all(side.lines.map((line, l) => Promise.all(line.map((s, k) => (l === at[0] && k === at[1] ? face({ id: mole?.id ?? null, name: fake }) : face(s)))))),
      at, real: await face(side.lines[at[0]]![at[1]]! ?? { id: null, name: real }), taps: v.taps,
    };
  }))).filter((r) => r !== null);
}

const TAB: Record<RunCat, string> = { age: 'Age', height: 'Height', apps: 'Apps', goals: 'Goals', clubs: 'Clubs' };

/** `kept`: { lines: number[][] }, each a line of places in the walk-out order. */
export async function orderRounds(date: string, kept: unknown): Promise<OrderRound[]> {
  const { byId } = await loadData(), lines = list(field(kept, 'lines')) ?? [];
  const blank = [0, 1, 2, 3, 4];
  const read = lines.length ? await runOrder(date, [0, 1].map((i) => lines[i] ?? blank)) : null;
  const mine = read ? lines : []; // lines that do not read are as good as not kept
  const v = read ?? await runOrder(date, [blank, blank]);
  if (!v) return [];
  const faces = await Promise.all(v.players.map((p) => faceOf(byId.get(p.id), p.name)));
  return v.cats.map((cat, i): OrderRound => {
    const values = v.values[i]!, truth = trueOrder(values), line = mine[i] as number[] | undefined;
    const low = values[truth[0]!]!, range = values[truth.at(-1)!]! - low || 1;
    return {
      kind: 'order', kept: !!line, out: false, tab: TAB[cat],
      line: truth.map((p) => ({
        face: faces[p]!, size: (values[p]! - low) / range,
        ...(cat === 'age' ? { value: String(new Date(-values[p]! * 86_400_000).getUTCFullYear()), unit: '' } : (({ big, unit }) => ({ value: big, unit }))(shown(cat, values[p]!, date))),
      })),
      mine: line ? line.map((p) => truth.indexOf(p)) : null,
    };
  });
}
