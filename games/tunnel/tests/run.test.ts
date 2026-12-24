import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildWorld, type Inputs } from '../lib/day';
import { CATEGORIES } from '../lib/rules';
import { addDays, catsOf, composeDay, extend, problems, RUN_ORDER_ALL_FROM, RUN_ORDER_PHOTO_FROM, RUN_ORDER_START, type RunOrderDay } from '../lib/run';
import { checkedPhotos } from '../../../src/lib/portraits';
import { runOrder } from '../run/server';
import { yearsOld } from '../lib/words';

const json = <T,>(f: string) => JSON.parse(readFileSync(f, 'utf8')) as T;
const world = buildWorld({
  pool: json<Inputs['pool']>('data/pool.json'),
  careers: json<{ players: Inputs['careers'] }>('data/careers.json').players,
  facts: json<Inputs['facts']>('games/tunnel/data/facts.json'),
});
const days = json<RunOrderDay[]>('games/tunnel/data/run.json');

describe('the line-up schedule', () => {
  it('keeps every promise, day after day, from its start', () => {
    expect(days[0]!.date).toBe(RUN_ORDER_START);
    days.forEach((d, i) => {
      if (i > 0) expect(d.date).toBe(addDays(days[i - 1]!.date, 1));
      expect(problems(world, d, days.slice(0, i))).toEqual([]);
    });
  });

  it('is the same every time it runs, and runs half a year', () => {
    const a = extend(world, [], addDays(RUN_ORDER_START, 181));
    a.forEach((d, i) => expect(problems(world, d, a.slice(0, i))).toEqual([]));
    expect(extend(world, [], addDays(RUN_ORDER_START, 9))).toEqual(a.slice(0, 10));
  });

  it('shows only faces we have checked photos of, from the day the rule began', () => {
    const photos = checkedPhotos(json('data/portraits.json'));
    days.forEach((d, i) => expect(problems(world, d, days.slice(0, i), photos)).toEqual([]));
    const later = days.find((d) => d.date >= RUN_ORDER_PHOTO_FROM)!;
    expect(later.players.every((id) => photos.has(id))).toBe(true);
    const kept = days.filter((d) => d.date < RUN_ORDER_PHOTO_FROM);
    const a = extend(world, kept, addDays(RUN_ORDER_PHOTO_FROM, 181), photos);
    a.forEach((d, i) => expect(problems(world, d, a.slice(0, i), photos)).toEqual([]));
  });

  it('brings all five categories round, two a day, never the same pair as the day before', () => {
    const big = days.filter((d) => d.date >= RUN_ORDER_ALL_FROM);
    expect(big.length).toBeGreaterThan(13);
    for (let i = 0; i + 5 <= big.length; i++) expect(new Set(big.slice(i, i + 5).flatMap(catsOf)).size).toBe(CATEGORIES.length);
    big.slice(1).forEach((d, i) => expect(catsOf(d)).not.toEqual(catsOf(big[i]!)));
    big.forEach((d) => expect(Object.keys(d.values).sort()).toEqual([...catsOf(d)].sort()));
  });

  it('refuses a day that breaks a rule', () => {
    const d = composeDay(world, RUN_ORDER_START, []);
    expect(problems(world, { ...d, values: { ...d.values, height: d.values.height!.map(() => 180) } }, [])).not.toEqual([]);
    expect(problems(world, d, [{ ...d, date: addDays(d.date, -1), club: 'none' }])).not.toEqual([]);
    expect(problems(world, { ...d, players: [d.players[0]!, ...d.players.slice(0, 4)] }, [])).not.toEqual([]);
  });
});

describe('the ages on the cards', () => {
  const born = (d: string) => -Date.parse(`${d}T00:00:00Z`) / 86400000;
  it('counts whole years to the puzzle\'s day', () => {
    expect(yearsOld(born('1990-12-25'), '2026-12-24')).toBe(35);
    expect(yearsOld(born('1990-12-25'), '2026-12-25')).toBe(36);
    expect(yearsOld(born('2004-02-29'), '2026-02-28')).toBe(21);
  });
  it('never shows two of a day\'s five at the same age', () => {
    days.filter((d) => d.values.age).forEach((d) => expect(new Set(d.values.age!.map((v) => yearsOld(v, d.date))).size, d.date).toBe(5));
  });
});

describe('serving a line-up day', () => {
  const d = days[0]!;
  const now = new Date(`${d.date}T12:00:00Z`);
  it('holds the values back until a line is locked', async () => {
    const v = (await runOrder(d.date, [], now))!;
    expect(v.players.map((p) => p.id)).toEqual(d.players);
    expect(v.values).toEqual([]);
    expect((await runOrder(d.date, [[0, 1, 2, 3, 4]], now))!.values).toEqual([d.values.age]);
    expect((await runOrder(d.date, [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0]], now))!.values).toEqual([d.values.age, d.values.height]);
  });
  it('refuses bad lines and days ahead', async () => {
    expect(await runOrder(d.date, [[0, 0, 1, 2, 3]], now)).toBeNull();
    expect(await runOrder(d.date, [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]], now)).toBeNull();
    expect(await runOrder(addDays(d.date, 5), [], now)).toBeNull();
  });
});
