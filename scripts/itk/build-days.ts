/**
 * Keep ITK's schedule ahead of the calendar. Run daily by
 * .github/workflows/itk-days.yml; safe to run by hand.
 *
 *   npm run itk:days            top up if fewer than 14 days are left
 *   npm run itk:days -- --print print the days still to be played, answers included
 *
 * Reads only committed files, so a rerun writes the same days.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { buildWorld } from '../../games/itk/lib/world';
import { addDays, daysBetween, EPOCH, extend, MIN_AHEAD, TOP_UP, type StoredDay } from '../../games/itk/lib/day';
import { problems } from '../../games/itk/lib/check';
import { withLead } from '../../games/itk/lib/leads';
import { checkedPhotos } from '../../src/lib/portraits';
import { readInputs } from './inputs';

export const DAYS = 'games/itk/data/days.json';

const today = new Date().toISOString().slice(0, 10);
const stored: StoredDay[] = existsSync(DAYS) ? (JSON.parse(readFileSync(DAYS, 'utf8')) as StoredDay[]) : [];
// A shirt hung since these were composed: its player opens his day, unless someone somewhere may already be playing it.
const days = stored.map((d) => (d.date > addDays(today, 1) ? { ...d, rounds: withLead(d.date, d.rounds) } : d));
const led = days.filter((d, i) => d.rounds[0]!.player !== stored[i]!.rounds[0]!.player).map((d) => d.date);
const world = buildWorld(readInputs());
const photos = checkedPhotos(JSON.parse(readFileSync('data/portraits.json', 'utf8')) as Record<string, { source: string; url?: string }>);

const last = days[days.length - 1]?.date;
const ahead = last ? daysBetween(today, last) : -1;
let all = days;
if (ahead < MIN_AHEAD || led.length) {
  if (ahead < MIN_AHEAD) all = extend(world, days, EPOCH, addDays(today < EPOCH ? EPOCH : today, TOP_UP), photos);
  const fresh = all.slice(days.length);
  const bad = all.flatMap((d, i) => (i >= days.length || (led[0] && d.date >= led[0]) ? problems(world, d, all.slice(0, i), photos) : []));
  if (bad.length) throw new Error(`ITK schedule broke its own rules:\n${bad.join('\n')}`);
  // One day a line: a reviewable diff.
  writeFileSync(DAYS, `[\n${all.map((d) => JSON.stringify(d)).join(',\n')}\n]\n`);
  if (led.length) console.log(`${led.length} days opened by the player on the shirt, from ${led[0]}`);
  if (fresh.length) console.log(`${fresh.length} new days, ${fresh[0]!.date} to ${fresh[fresh.length - 1]!.date} (${world.eligible.length} players eligible)`);
} else {
  console.log(`${ahead} days in hand, nothing to do.`);
}

if (process.argv.includes('--print')) {
  const name = (q: string) => (world.clubs[q]?.name ?? q).replace(/ F\.C\.| A\.F\.C\./, '');
  for (const d of all.filter((x) => x.date >= today)) {
    console.log(`\n${d.date}`);
    for (const r of d.rounds) {
      const trail = r.stops.map((s, i) => `${i === r.fake ? '*' : ''}${name(s.club)} ${s.year}${s.loan ? ' (loan)' : ''}`).join(' → ');
      console.log(`  ${r.name} [${r.kind}] ${trail}${r.real ? `   (really ${name(r.real)})` : ''}`);
    }
  }
}
