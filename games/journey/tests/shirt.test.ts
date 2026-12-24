import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dateOfDay, dayNumber } from '../../../src/lib/daily';
import { CULT, CULT_FROM, FIRST_SHIRTS, leadOn } from '../../../src/lib/run/shirts';
import { shirtOfDay } from '../server';

const day = (i: number) => dateOfDay(dayNumber(CULT_FROM) + i);

describe('the shirt of the day', () => {
  it('keeps the days already shown, then goes round the cult shirts, one a day', async () => {
    expect((await shirtOfDay('2026-12-23'))!.back).toBe('SAKA');
    expect((await shirtOfDay('2026-12-25'))!.back).toBe('BOWEN');
    expect((await shirtOfDay(day(0)))!.back).toBe('PAYET');
    expect((await shirtOfDay(day(CULT.length)))!.back).toBe('PAYET');
  });

  it('gives a player the first game only the first time his shirt goes up', async () => {
    expect(leadOn('2026-12-25')).toBeNull();
    expect((await shirtOfDay(day(0)))!.leads).toBe(true);
    expect(leadOn(day(CULT.length - 1))!.back).toBe('DEENEY');
    expect((await shirtOfDay(day(CULT.length)))!.leads).toBe(false);
  });

  it('has a full story for every shirt: a real player with league games in that shirt, each club once', async () => {
    for (let i = -FIRST_SHIRTS.length; i < CULT.length; i++) {
      const f = await shirtOfDay(day(i));
      expect(f, day(i)).not.toBeNull();
      expect(f!.club.apps, f!.name).toBeGreaterThan(40);
      expect(existsSync(`public/journey/room/shirts/${f!.img}.webp`), f!.img).toBe(true);
      expect(f!.clubs.some((c) => c.id === f!.club.id)).toBe(true);
      expect(new Set(f!.clubs.map((c) => c.id)).size).toBe(f!.clubs.length);
    }
  });
});
