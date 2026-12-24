import { describe, expect, it } from 'vitest';
import { runScore } from '../../../src/lib/run/score';
import { FROM, hops, marksFor, placeOf, standingOf, timesFor, TO } from '../reveal-scene';

const every = Array.from({ length: 201 }, (_, k) => k / 2);

describe('the hill', () => {
  it('takes a hop a game, always onward, and lands on your place', () => {
    for (const r of every) {
      const marks = marksFor(r), at = hops(marks);
      expect(at).toHaveLength(6);
      expect(at.at(-1)).toBe(placeOf(runScore(marks)));
      at.reduce((a, b) => { expect(b).toBeGreaterThanOrEqual(a); return b; }, FROM);
    }
  });

  it('keeps every place on the hill, also for nothing and for full marks', () => {
    for (const r of every) { expect(placeOf(r)).toBeGreaterThan(FROM); expect(placeOf(r)).toBeLessThan(TO); }
    expect(hops([0, 0, 0, 0, 0, 0]).every(Number.isFinite)).toBe(true);
  });

  it('gives each hop its own time, then the lock, then the end', () => {
    for (const n of [1, 5, 6]) {
      const t = timesFor(n);
      expect(t.hop).toHaveLength(n);
      t.hop.forEach((h, k) => { expect(t.land[k]).toBeGreaterThan(h); if (k) expect(h).toBeGreaterThan(t.land[k - 1]!); });
      expect(t.lock).toBeGreaterThan(t.land.at(-1)!);
      expect(t.end).toBeGreaterThan(t.lock);
    }
  });

  it('names the standing: Top X% in the top half, the band below it', () => {
    expect([74, 60, 59, 48, 20].map(standingOf)).toEqual(['Top 18%', 'Top 50%', 'Solid', 'Decent', 'Basic']);
  });

  it('makes up marks that average a previewed score', () => {
    for (const r of every) {
      const m = marksFor(r);
      expect(Math.abs(runScore(m) - r)).toBeLessThanOrEqual(0.1);
      expect(Math.min(...m)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...m)).toBeLessThanOrEqual(100);
    }
  });
});
