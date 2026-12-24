import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIRTS, shirtOfDay } from '../server';

const day = (i: number) => new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10);

describe('the shirt of the day', () => {
  it('starts with Saka and goes round, one a day, back as well as forward', async () => {
    expect((await shirtOfDay(day(0)))!.back).toBe('SAKA');
    expect((await shirtOfDay(day(SHIRTS.length)))!.back).toBe('SAKA');
    expect((await shirtOfDay(day(-1)))!.back).toBe(SHIRTS.at(-1)!.back);
  });

  it('has a full story for every shirt: a real player with league games in that shirt', async () => {
    for (let i = 0; i < SHIRTS.length; i++) {
      const f = await shirtOfDay(day(i));
      expect(f, SHIRTS[i]!.back).not.toBeNull();
      expect(f!.club.apps).toBeGreaterThan(50);
      expect(existsSync(`public/journey/room/shirts/${f!.img}.webp`), f!.img).toBe(true);
      expect(f!.clubs.some((c) => c.id === f!.club.id)).toBe(true);
    }
  });
});
