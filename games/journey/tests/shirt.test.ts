import { describe, expect, it } from 'vitest';
import { backName, shirtOfDay } from '../server';

describe('the shirt on the chair', () => {
  it('prints the surname as a kit does', () => {
    expect(backName('Vitor Roque')).toBe('ROQUE');
    expect(backName('Neymar')).toBe('NEYMAR');
  });

  it('picks the same real player for a date, with a short finished Barcelona spell', async () => {
    const a = await shirtOfDay('2026-12-07'), b = await shirtOfDay('2026-12-07');
    expect(a).not.toBeNull();
    expect(b?.id).toBe(a?.id);
    expect(a!.barca.apps).toBeGreaterThanOrEqual(1);
    expect(a!.barca.apps).toBeLessThanOrEqual(15);
    expect(a!.barca.last).toBeLessThanOrEqual(2025);
    expect(a!.clubs.some((c) => c.id === 'Q7156')).toBe(true);
  });

  it('changes name from one day to the next', async () => {
    const ids = new Set<string>();
    for (const d of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10']) ids.add((await shirtOfDay(d))!.id);
    expect(ids.size).toBeGreaterThan(1);
  });
});
