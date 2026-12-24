import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readInputs } from '../../../scripts/itk/inputs';
import { CULT, CULT_FROM } from '../../../src/lib/run/shirts';
import { addDays, type StoredDay } from '../lib/day';
import { LEADS, withLead } from '../lib/leads';
import { buildTrail, buildWorld } from '../lib/world';

const inputs = readInputs(), world = buildWorld(inputs);
const days = new Map((JSON.parse(readFileSync('games/itk/data/days.json', 'utf8')) as StoredDay[]).map((d) => [d.date, d]));

describe('the player on the shirt', () => {
  it('has a career for every shirt: his own clubs in a row, and one he never joined', () => {
    for (const { id, club, back } of CULT) {
      const r = LEADS[id]!, trail = buildTrail(inputs.careers[id]!.stints ?? [], world.isReserve);
      const key = (s: { q?: string; club?: string; from?: number; year?: number; loan: boolean }) => `${s.q ?? s.club}@${s.from ?? s.year}${s.loan ? '*' : ''}`;
      const real = r.stops.filter((_, i) => i !== r.fake).map(key).join(' ');
      expect(trail.map(key).join(' '), back).toContain(real);
      expect(world.owned(id).has(r.stops[r.fake]!.club), back).toBe(false);
      expect(r.stops.some((s) => s.club === club), back).toBe(true);
      expect(r.stops.length).toBeLessThanOrEqual(9);
      for (const s of r.stops) expect(world.clubs[s.club]?.crestUrl, `${back} ${s.club}`).toBeTruthy();
      expect(r.stops.every((s, i) => !i || s.year >= r.stops[i - 1]!.year), back).toBe(true);
    }
  });

  it('opens the day his shirt first goes up', () => {
    CULT.forEach((s, i) => expect(days.get(addDays(CULT_FROM, i))!.rounds[0]!.player, s.back).toBe(s.id));
  });

  it('goes in once, whoever asks twice', () => {
    const d = days.get(CULT_FROM)!;
    expect(withLead(d.date, d.rounds)).toEqual(d.rounds);
    expect(d.rounds).toHaveLength(5);
  });
});
