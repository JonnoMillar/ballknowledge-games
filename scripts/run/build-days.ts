/**
 * Keep the daily run's own schedules ahead of the calendar: Log the shot's
 * goals (games/pin/data/run.json), Find the mole's planted XIs
 * (games/bluff/data/run.json), Line them up's fives
 * (games/tunnel/data/run.json) and Read the season's boards
 * (games/season-line/data/run.json). Run daily by
 * .github/workflows/run-days.yml; safe to run by hand.
 *
 *   npm run run:days            top up whichever has fewer than 14 days left
 *   npm run run:days -- --print print the days still to be played
 *
 * Reads only committed files, so a rerun writes the same days.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { addDays, extend as extendPin, memorable, MIN_AHEAD, problems as pinProblems, TOP_UP, type RunPinDay } from '../../games/pin/lib/run';
import type { Goals } from '../../games/pin/lib/types';
import { extend as extendMole, knownSides, problems as moleProblems, type RunMoleDay } from '../../games/bluff/lib/run';
import type { Side } from '../../games/bluff/lib/types';
import { buildWorld, type Inputs } from '../../games/tunnel/lib/day';
import { checkedPhotos } from '../../src/lib/portraits';
import { catsOf, extend as extendOrder, problems as orderProblems, type RunOrderDay } from '../../games/tunnel/lib/run';
import { extendRun, problems as slProblems, type RunSlDay } from '../../games/season-line/lib/run';
import type { RunBoard } from '../../games/season-line/lib/run-boards';
import type { StoredDay } from '../../games/season-line/lib/types';

const today = new Date().toISOString().slice(0, 10);
const print = process.argv.includes('--print');
const write = (path: string, days: unknown[]) => writeFileSync(path, `[\n${days.map((d) => JSON.stringify(d)).join(',\n')}\n]\n`);
const read = <T,>(path: string): T[] => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T[]) : []);
const ahead = (days: { date: string }[]) => {
  const last = days[days.length - 1]?.date;
  return last ? Math.round((Date.parse(last) - Date.parse(today)) / 86_400_000) : -1;
};

// ── Log the shot ──────────────────────────────────────────────────────────
export const PIN_RUN = 'games/pin/data/run.json';
const goals = JSON.parse(readFileSync('games/pin/data/goals.json', 'utf8')) as Goals;
const pinDays = read<RunPinDay>(PIN_RUN);
const famousGoals = memorable(goals, JSON.parse(readFileSync('data/pool.json', 'utf8')) as { id: string; name: string; aliases?: string[] }[], JSON.parse(readFileSync('data/player-views.json', 'utf8')) as Record<string, number>);
if (ahead(pinDays) < MIN_AHEAD) {
  const all = extendPin(goals, pinDays, addDays(today, TOP_UP), famousGoals);
  const fresh = all.slice(pinDays.length);
  const bad = fresh.flatMap((d, i) => pinProblems(goals, d, all.slice(0, pinDays.length + i), famousGoals));
  if (bad.length) throw new Error(`run pin schedule broke its own rules:\n${bad.join('\n')}`);
  write(PIN_RUN, all);
  console.log(`Log the shot: ${fresh.length} new days, ${fresh[0]?.date} to ${fresh[fresh.length - 1]?.date}`);
} else console.log(`Log the shot: ${ahead(pinDays)} days in hand.`);
if (print) for (const d of read<RunPinDay>(PIN_RUN).filter((x) => x.date >= today)) console.log(`${d.date}  ${d.goals.map((s) => `${goals[s]!.scorer} (${goals[s]!.date})`).join(' · ')}`);

// ── Find the mole ─────────────────────────────────────────────────────────
export const MOLE_RUN = 'games/bluff/data/run.json';
const sides = JSON.parse(readFileSync('games/bluff/data/sides.json', 'utf8')) as Side[];
const fame = new Map((JSON.parse(readFileSync('data/pool.json', 'utf8')) as { id: string; fame: { value: number } }[]).map((p) => [p.id, p.fame.value]));
const knownXis = knownSides(sides, JSON.parse(readFileSync('data/player-views.json', 'utf8')) as Record<string, number>);
const moleDays = read<RunMoleDay>(MOLE_RUN);
if (ahead(moleDays) < MIN_AHEAD) {
  const all = extendMole(sides, fame, moleDays, addDays(today, TOP_UP), knownXis);
  const fresh = all.slice(moleDays.length);
  const bad = fresh.flatMap((d, i) => moleProblems(sides, fame, d, all.slice(0, moleDays.length + i), knownXis));
  if (bad.length) throw new Error(`run mole schedule broke its own rules:\n${bad.join('\n')}`);
  write(MOLE_RUN, all);
  console.log(`Find the mole: ${fresh.length} new days, ${fresh[0]?.date} to ${fresh[fresh.length - 1]?.date}`);
} else console.log(`Find the mole: ${ahead(moleDays)} days in hand.`);
if (print) {
  const byKey = new Map(sides.map((s) => [s.key, s]));
  for (const d of read<RunMoleDay>(MOLE_RUN).filter((x) => x.date >= today)) {
    console.log(`${d.date}  ${d.moles.map((m) => {
      const s = byKey.get(m.side)!;
      const name = Object.values(s.help).flat().find((p) => p!.id === m.fake)?.name;
      const slot = s.lines[m.at[0]]![m.at[1]]!;
      return `${s.team} (${s.comp}, ${s.date.slice(0, 4)}) ${name} for ${slot.name} [${slot.pos}]`;
    }).join(' · ')}`);
  }
}

// ── Line them up ──────────────────────────────────────────────────────────
export const ORDER_RUN = 'games/tunnel/data/run.json';
const world = buildWorld({
  pool: JSON.parse(readFileSync('data/pool.json', 'utf8')) as Inputs['pool'],
  careers: (JSON.parse(readFileSync('data/careers.json', 'utf8')) as { players: Inputs['careers'] }).players,
  facts: JSON.parse(readFileSync('games/tunnel/data/facts.json', 'utf8')) as Inputs['facts'],
});
const orderDays = read<RunOrderDay>(ORDER_RUN);
const photos = checkedPhotos(JSON.parse(readFileSync('data/portraits.json', 'utf8')) as Record<string, { source: string; url?: string }>);
if (ahead(orderDays) < MIN_AHEAD) {
  const all = extendOrder(world, orderDays, addDays(today, TOP_UP), photos);
  const fresh = all.slice(orderDays.length);
  const bad = fresh.flatMap((d, i) => orderProblems(world, d, all.slice(0, orderDays.length + i), photos));
  if (bad.length) throw new Error(`run order schedule broke its own rules:\n${bad.join('\n')}`);
  write(ORDER_RUN, all);
  console.log(`Line them up: ${fresh.length} new days, ${fresh[0]?.date} to ${fresh[fresh.length - 1]?.date}`);
} else console.log(`Line them up: ${ahead(orderDays)} days in hand.`);
if (print) {
  const clubNames = JSON.parse(readFileSync('data/clubs.json', 'utf8')) as Record<string, { name: string }>;
  for (const d of read<RunOrderDay>(ORDER_RUN).filter((x) => x.date >= today)) {
    console.log(`${d.date}  ${clubNames[d.club]?.name ?? d.club}: ${d.players.map((id, i) => `${world.byId.get(id)!.name} (${catsOf(d).map((c) => `${c} ${c === 'age' ? new Date(-d.values.age![i]! * 86_400_000).getUTCFullYear() : d.values[c]![i]}`).join(', ')})`).join(' · ')}`);
  }
}

// ── Read the season ───────────────────────────────────────────────────────
export const SL_RUN = 'games/season-line/data/run.json';
const slBoards = read<RunBoard>('games/season-line/data/run-boards.json');
const daily = read<StoredDay>('games/season-line/data/days.json');
const slDays = read<RunSlDay>(SL_RUN);
if (ahead(slDays) < MIN_AHEAD) {
  const all = extendRun(slBoards, slDays, daily, addDays(today, TOP_UP));
  const fresh = all.slice(slDays.length);
  const bad = fresh.flatMap((d) => slProblems(slBoards, d, all, daily));
  if (bad.length) throw new Error(`run season schedule broke its own rules:\n${bad.join('\n')}`);
  write(SL_RUN, all);
  console.log(`Read the season: ${fresh.length} new days, ${fresh[0]?.date} to ${fresh[fresh.length - 1]?.date}`);
} else console.log(`Read the season: ${ahead(slDays)} days in hand.`);
if (print) for (const d of read<RunSlDay>(SL_RUN).filter((x) => x.date >= today)) {
  const b = slBoards.find((x) => x.id === d.board)!;
  console.log(`${d.date}  ${d.board}  ${b.level}  ${b.scorer} among ${b.others.join(', ')}`);
}
