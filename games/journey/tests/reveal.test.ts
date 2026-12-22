import { describe, expect, it } from 'vitest';
import { runScore, topPercent } from '../../../src/lib/run/score';
import { crowd, marksFor, standingOf } from '../reveal-scene';

const every = Array.from({ length: 201 }, (_, k) => k / 2);

describe('the scale in dots', () => {
  it('is always 100 dots, one of them you, on top of your column', () => {
    for (const r of every) {
      const dots = crowd(r), me = dots.filter((d) => d.you);
      expect(dots).toHaveLength(100);
      expect(me).toHaveLength(1);
      expect(Math.max(...dots.filter((d) => d.col === me[0]!.col).map((d) => d.row))).toBe(me[0]!.row);
    }
  });

  it('puts everyone ahead to the right and everyone behind level or left', () => {
    for (const r of every) for (const d of crowd(r)) if (!d.you) expect(d.ahead).toBe(d.col > 0);
  });

  it('says what Top X% says: the dots ahead are X less you, give or take one', () => {
    for (const r of every) expect(Math.abs(crowd(r).filter((d) => d.ahead).length - (topPercent(r) - 1))).toBeLessThanOrEqual(1);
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
