import type { RunDay } from '../../src/lib/run/progress';
import type { TaskId } from '../../src/lib/run/tasks';

/**
 * Two finished days for looking at the reveal and the Report without playing
 * (?reveal=74, ?report=48): real answers to 20 December 2026's games, marked
 * by the games' own rules, that come to exactly 74.0 and 48.0. Never saved.
 */
export interface Preview { date: string; run: RunDay; runs: Record<string, RunDay>; kept: Partial<Record<TaskId, unknown>> }

const DATE = '2026-12-20';
const pin = (x: number, y: number) => ({ pin: { x, y } });

const DAYS: Record<number, Pick<Preview, 'run' | 'kept'>> = {
  74: {
    run: { score: 74, finishedOn: DATE, results: {
      spoofed: { score: 75, find: 'Spotted first time: Donyell Malen never joined West Bromwich Albion', findScore: 100 },
      step: { score: 76.8, find: 'Sharp find: Moses at Inter Milan', findScore: 88.8 },
      pin: { score: 57.3 }, mole: { score: 75, find: 'Mole spotted: Badelj, Croatia 2022', findScore: 100 },
      order: { score: 85 }, season: { score: 75 },
    } },
    kept: {
      spoofed: [[{ index: 3 }], [{ index: 0 }, { index: 2 }]],
      step: [{ id: 'Q294951', grade: 'decent' }, { id: 'Q295637', grade: 'sharp' }],
      pin: [pin(24.8, 9.5), pin(34.8, 23.5), pin(34, 17.95)],
      mole: { xis: [{ taps: [[2, 0]] }, { taps: [[4, 0], [1, 3]] }] },
      order: { lines: [[1, 2, 3, 4, 0], [0, 3, 2, 4, 1]] },
      season: { clubs: ['Fulham', 'West Ham'], seasons: [2025] },
    },
  },
  48: {
    run: { score: 48, finishedOn: DATE, results: {
      spoofed: { score: 50, find: 'Spotted first time: Omari Hutchinson never joined Sheffield United', findScore: 100 },
      step: { score: 20 }, pin: { score: 58 }, mole: { score: 25 },
      order: { score: 95, find: 'Perfect line: Aston Villa by age', findScore: 100 }, season: { score: 40 },
    } },
    kept: {
      spoofed: [[{ index: 1 }, { index: 0 }], [{ index: 2 }]],
      step: [{ id: 'Q313316', grade: 'basic' }, { id: '', grade: null }],
      pin: [pin(24.8, 9.5), pin(34.8, 23.5), pin(34, 17.43)],
      mole: { xis: [{ taps: [[3, 0], [2, 0]] }, { taps: [[1, 0]], out: true }] },
      order: { lines: [[1, 3, 2, 4, 0], [0, 2, 1, 3, 4]] },
      season: { clubs: ['Fulham', 'Everton', 'West Ham'], seasons: [2023, 2025] },
    },
  },
};

/** The days before it, for the record. */
const BEFORE: [string, number][] = [
  ['2026-12-08', 51.2], ['2026-12-09', 63.8], ['2026-12-11', 44.6], ['2026-12-12', 70.1], ['2026-12-15', 58.3],
  ['2026-12-16', 66.9], ['2026-12-17', 81.4], ['2026-12-18', 55], ['2026-12-19', 61.7],
];

/** The day at R, or null when there is none at that score. */
export function sampleAt(r: number): Preview | null {
  const day = DAYS[r];
  return day ? { date: DATE, ...day, runs: { ...Object.fromEntries(BEFORE.map(([d, score]) => [d, { results: {}, finishedOn: d, score }])), [DATE]: day.run } } : null;
}
