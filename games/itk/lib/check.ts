import { daysBetween, FACES_FROM, fakeClub, FAKE_COOLDOWN, ROUNDS, RUN_FACES, type StoredDay } from './day';
import { leadRound } from './leads';
import type { World } from './world';

/**
 * The promises a day makes, checked against the schedule before it. Used by
 * the tests on the committed schedule and on a year generated from scratch.
 * Returns what is broken; empty means the day is sound.
 */
export function problems(w: World, day: StoredDay, before: readonly StoredDay[], photos: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const say = (s: string) => out.push(`${day.date}: ${s}`);
  const floor = day.floor, lead = leadRound(day.date);
  if (lead && day.rounds[0]?.player !== lead.player) say(`${lead.name} is on the shirt and does not open the day`);
  if (day.rounds.length !== ROUNDS) say(`${day.rounds.length} rounds`);
  if (new Set(day.rounds.map((r) => r.player)).size !== day.rounds.length) say('a player twice');
  if (new Set(day.rounds.map(fakeClub)).size !== day.rounds.length) say('a fake club twice');
  if (day.date >= FACES_FROM) for (const r of day.rounds.slice(0, RUN_FACES)) if (!photos.has(r.player) && r.player !== lead?.player) say(`${r.name} opens the day without a photo`);
  for (const r of day.rounds) {
    if (r.fake < 0 || r.fake >= r.stops.length) { say(`${r.name}: fake index ${r.fake}`); continue; }
    if (w.owned(r.player).has(fakeClub(r))) say(`${r.name}: fake ${fakeClub(r)} is a club he played for`);
    if ((r.mode === 'swap') !== (r.real != null)) say(`${r.name}: a swap names the club it covered, an insert does not`);
    for (const d of before) {
      const gap = daysBetween(d.date, day.date);
      for (const p of d.rounds) {
        if (p.player === r.player && gap < floor) say(`${r.name} again after ${gap} days (floor ${floor})`);
        if (p.player === r.player && fakeClub(p) === fakeClub(r)) say(`${r.name}: same fake ${fakeClub(r)} as ${d.date}`);
        if (fakeClub(p) === fakeClub(r) && gap <= FAKE_COOLDOWN) say(`fake ${fakeClub(r)} used ${gap} days ago`);
      }
    }
  }
  return out;
}
