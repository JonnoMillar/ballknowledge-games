import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLUB_GAP, clashes, extendRun, problems, RECENT_SEASONS, runScore, RUN_SL_GIVEN, RUN_SL_START, type RunSlDay } from '../lib/run';
import { five, inSquad, runBoards, RUN_SEASONS, telling, type RunBoard, type Spell } from '../lib/run-boards';
import { fact } from '../lib/fact';
import { extend } from '../lib/day';
import { runView } from '../server';
import { readSpells } from '../../../scripts/season-line/spells';
import type { StoredData, StoredDay } from '../lib/types';

const read = <T,>(f: string) => JSON.parse(readFileSync(`games/season-line/data/${f}`, 'utf8')) as T;
const data = read<StoredData>('seasons.json');
const daily = read<StoredDay[]>('days.json');
const run = read<RunSlDay[]>('run.json');
const boards = read<RunBoard[]>('run-boards.json');
const byId = new Map(boards.map((b) => [b.id, b]));
const pool = boards.filter((b) => b.pool);
const given = run.filter((d) => d.date >= RUN_SL_GIVEN);

const spell = (id: string, more: Partial<Spell> = {}): Spell =>
  ({ id, name: id, from: 2015, to: 2020, apps: 150, goals: 30, positions: ['FWD'], views: 500_000, began: 2008, loans: [], ...more });
const squad = [
  spell('Ace', { goals: 90 }), spell('Second', { goals: 80 }), spell('Wide', { goals: 40 }), spell('Playmaker', { positions: ['MID'], goals: 25 }),
  spell('Ten', { positions: ['MID'], goals: 24 }), spell('Reserve', { goals: 20 }), spell('Keeper', { positions: ['GK'], goals: 0, views: 900_000 }),
];
const top = (names: string[], goals = 15) => ({ names, goals });

describe('the five names', () => {
  it('hides the scorer among four who could have done it', () => {
    const f = five(squad, 2016, top(['Ace']), 2026)!;
    expect(f.scorer).toBe('Ace');
    expect(f.others).toHaveLength(4);
    expect(f.others).not.toContain('Ace');
    expect(f.others).not.toContain('Keeper');
  });
  it('never offers a joint top scorer as a wrong answer, or as the clue', () => {
    const f = five(squad, 2016, top(['Ace', 'Second']), 2026)!;
    expect(f.others).not.toContain('Second');
    expect(f.squad).not.toBe('Second');
  });
  it('never gives one of the five away as the squad clue', () => {
    const f = five(squad, 2016, top(['Ace']), 2026)!;
    expect(f.squad).toBe('Keeper');
    expect([f.scorer, ...f.others]).not.toContain(f.squad);
  });
  it('gives up rather than pad: too few fair names, or a top scorer it cannot place', () => {
    expect(five(squad.filter((s) => s.id !== 'Ten' && s.id !== 'Reserve'), 2016, top(['Ace']), 2026)).toBeNull();
    expect(five(squad.map((s) => (s.id === 'Wide' || s.id === 'Reserve' ? { ...s, views: 900 } : s)), 2016, top(['Ace']), 2026)).toBeNull();
    expect(five(squad, 2016, top(['Ace', 'Nobody We Know']), 2026)).toBeNull();
  });
  it('was there that season: not before he signed, after he left, or out on loan', () => {
    expect(inSquad(spell('A'), 2015)).toBe(true);
    expect(inSquad(spell('A'), 2014)).toBe(false);
    expect(inSquad(spell('A'), 2020)).toBe(false);
    expect(inSquad(spell('A', { loans: [{ from: 2017, to: 2018 }] }), 2017)).toBe(false);
  });
});

describe('the run boards', () => {
  it('has months of them, from seasons a 16 to 26 year old knows', () => {
    expect(pool.length).toBeGreaterThan(100);
    const newest = data.seasons.at(-1)!.start;
    for (const b of pool) expect(b.start).toBeGreaterThan(newest - RUN_SEASONS);
  });
  it('each has five different names, a rival from the league, and no clue that is an answer', () => {
    for (const b of pool) {
      const table = data.seasons.find((s) => s.id === b.season)!.table;
      expect(new Set([b.scorer, ...b.others]).size, b.id).toBe(5);
      expect(b.top.names.some((n) => b.others.includes(n) || b.squad === n), b.id).toBe(false);
      expect([b.scorer, ...b.others], b.id).not.toContain(b.squad);
      expect(b.squad, b.id).not.toBe('');
      expect(Object.keys(table), b.id).toContain(b.rival);
      expect(b.rival, b.id).not.toBe(b.club);
    }
  });
  it('splits the pool in thirds by difficulty', () => {
    for (const l of ['Easy', 'Medium', 'Hard']) expect(pool.filter((b) => b.level === l).length / pool.length).toBeCloseTo(1 / 3, 1);
  });
  it('a title says more than fourth, and fourth more than a flat eleventh', () => {
    const [first, fourth, mid] = [1, 4, 11].map((p) => telling(Array(38).fill(p), 20, []));
    expect(first).toBeGreaterThan(fourth!);
    expect(fourth).toBeGreaterThan(mid!);
  });
  it('is the same every time it is worked out', () => {
    const spells = readSpells(data.clubs);
    const keep = new Set(run.map((d) => d.board));
    expect(runBoards(data, spells, keep)).toEqual(runBoards(data, spells, keep));
  });
});

describe('the fact', () => {
  const at = (...runs: [number, number][]) => runs.flatMap(([p, n]) => Array<number>(n).fill(p));
  it('reads the turn a season took off the table', () => {
    expect(fact(at([1, 38]), 20, 14)).toBe('Champions, a year after finishing 14th.');
    expect(fact(at([1, 38]), 20, 2)).toBe('Champions, and top nearly all season.');
    expect(fact(at([1, 25], [2, 13]), 20, 3)).toBe('Top after 25 of the 38 games, and finished 2nd.');
    expect(fact(at([5, 10], [12, 5], [4, 23]), 20, 5)).toBe('12th after 15 games, and finished 4th.');
  });
  it('has something to say about every board', () => {
    for (const b of boards) {
      const t = data.seasons.find((s) => s.id === b.season)!.table;
      const said = fact(t[b.club]!, Object.keys(t).length, null);
      expect(said, b.id).toMatch(/^[A-Z0-9].*\.$/);
      expect(said, b.id).not.toMatch(/undefined|NaN|Infinity/);
    }
  });
});

describe('the run schedule', () => {
  it('keeps every promise, clear of the daily, from its start', () => {
    expect(run[0]!.date).toBe(RUN_SL_START);
    for (const d of run) expect(problems(boards, d, run, daily)).toEqual([]);
  });
  it('asks for the club and the scorer every day from the change on', () => {
    expect(given.length).toBeGreaterThan(20);
    for (const d of given) expect(byId.get(d.board)!.others, d.date).toHaveLength(4);
  });
  it('runs a year, is the same every time, and never repeats a club inside its gap', () => {
    const year = extendRun(boards, [], daily, '2027-11-12');
    expect(year).toHaveLength(365);
    expect(extendRun(boards, [], daily, '2026-11-22')).toEqual(year.slice(0, 10));
    year.forEach((d, i) => expect(year.slice(Math.max(0, i - CLUB_GAP), i).map((x) => x.board.split('|')[1])).not.toContain(d.board.split('|')[1]));
  });
  it('leans to seasons the players watched: four days in five from the last ten', () => {
    const newest = data.seasons.at(-1)!.start;
    const next = extendRun(boards, run, daily, '2027-06-30').filter((d) => d.date >= RUN_SL_GIVEN);
    const recent = next.filter((d) => byId.get(d.board)!.start > newest - RECENT_SEASONS).length / next.length;
    expect(recent).toBeGreaterThan(0.75);
    expect(recent).toBeLessThan(0.85);
  });
  it('the daily keeps clear of the run when it extends', () => {
    const more = extend(data.boards, daily, '2027-03-01', undefined, run);
    for (const d of more.slice(daily.length)) expect(clashes(d.board, d.date, run)).toBe(false);
  });
});

describe('scoring', () => {
  it('club 70/50/30, scorer +30 on the first go or +15 on the second', () => {
    expect(runScore(1, 1)).toBe(100);
    expect(runScore(1, null)).toBe(70);
    expect(runScore(2, 2)).toBe(65);
    expect(runScore(3, 2)).toBe(45);
    expect(runScore(3, null)).toBe(30);
    expect(runScore(null, 1)).toBe(30);
    expect(runScore(null, null)).toBe(0);
  });
  it('a past day with no scorer to pick is out of 100 on the club alone', () => {
    expect(runScore(1, null, true)).toBe(100);
    expect(runScore(3, null, true)).toBe(43);
    expect(runScore(null, null, true)).toBe(0);
  });
});

/** Everything the server sent, as text: an answer hidden anywhere in it is found. */
const text = (v: unknown) => JSON.stringify(v);
const opened = run.filter((d) => d.date <= new Date().toISOString().slice(0, 10));
const day = opened.find((d) => byId.get(d.board)!.others.length === 4)!;
const short = opened.find((d) => byId.get(d.board)!.others.length === 0)!;

describe('serving a board', () => {
  const b = byId.get(day.board)!;
  const wrong = Object.keys(data.seasons.find((s) => s.id === b.season)!.table).filter((c) => c !== b.club && c !== b.rival);
  const names = [...new Set([b.scorer, ...b.top.names])];

  it('gives the season, the line and the difficulty from the start, and nothing else', async () => {
    const v = (await runView(day.date, []))!;
    expect(v).toMatchObject({ start: b.start, level: b.level, rival: null, squad: null, club: null, five: [], answer: null });
    expect(v.line).toHaveLength(v.games);
    expect(v.clubs.map((c) => c.club).sort()).toEqual(Object.keys(data.seasons.find((s) => s.id === b.season)!.table).sort());
  });
  it('a miss earns the rival, a second the squad player', async () => {
    const one = (await runView(day.date, [wrong[0]]))!;
    expect(one.rival).toMatchObject({ club: b.rival });
    expect(one.squad).toBeNull();
    const two = (await runView(day.date, [wrong[0], wrong[1]]))!;
    expect(two.squad).toBe(b.squad);
    expect(two.club).toBeNull();
  });
  it('sends no answer early: not the club, the scorer or the five', async () => {
    for (const clubs of [[], [wrong[0]], [wrong[0], wrong[1]], ['', '']]) {
      const v = (await runView(day.date, clubs, [b.scorer]))!;
      const { clubs: list, ...rest } = v;
      expect(list.length).toBe(20);
      expect(rest.club).toBeNull();
      expect(rest.answer).toBeNull();
      expect(rest.five).toEqual([]);
      expect(text({ ...rest, guesses: [] })).not.toContain(`"${b.club}"`);
      for (const n of [...names, ...b.others]) expect(text(rest)).not.toContain(n);
    }
  });
  it('with the club found, the five carry no sign of which', async () => {
    for (const scorers of [[], [b.others[0]]]) {
      const v = (await runView(day.date, [b.club], scorers))!;
      expect(v.clubAt).toBe(1);
      expect(v.answer).toBeNull();
      expect(v.five).toEqual([b.scorer, ...b.others].sort((x, y) => x.localeCompare(y)));
      expect(text({ ...v, five: [] })).not.toContain(b.scorer);
    }
  });
  it('ends on the right scorer, or two misses, and stops there', async () => {
    expect((await runView(day.date, [b.club], [b.scorer]))!.answer).toMatchObject({ scorer: b.scorer, names: b.top.names, goals: b.top.goals, at: 1 });
    expect((await runView(day.date, [b.club], [b.others[0], b.scorer]))!.answer!.at).toBe(2);
    expect((await runView(day.date, [b.club], [null, null]))!.answer!.at).toBeNull();
    expect((await runView(day.date, [b.club], [b.scorer, b.others[0]]))!.picks).toHaveLength(1);
  });
  it('three misses show the club and still leave the scorer to win', async () => {
    const v = (await runView(day.date, ['', wrong[0], wrong[1]]))!;
    expect(v).toMatchObject({ clubAt: null, club: { club: b.club }, answer: null });
    expect(v.five).toHaveLength(5);
    expect((await runView(day.date, ['', '', ''], [b.scorer]))!.answer!.at).toBe(1);
  });
  it('refuses what is not a choice', async () => {
    expect(await runView(day.date, ['Real Madrid'])).toBeNull();
    expect(await runView(day.date, [b.club], ['Lionel Messi'])).toBeNull();
    expect(await runView('2031-01-01', [])).toBeNull();
  });
  it('a tie shows both scorers and names the one who was among the five', () => {
    const ties = pool.filter((x) => x.top.names.length > 1);
    expect(ties.length).toBeGreaterThan(0);
    for (const t of ties) expect(t.top.names, t.id).toContain(t.scorer);
  });
});

describe('days played before the change', () => {
  it('open finished, whatever the player had done', async () => {
    for (const d of opened) for (const clubs of [[], [''], ['', '', ''], [byId.get(d.board)!.club]]) {
      const v = await runView(d.date, clubs, undefined, true);
      expect(v?.club, d.date).not.toBeNull();
      expect(v?.answer, d.date).not.toBeNull();
    }
  });
  it('one whose five cannot be filled asks for the club alone', async () => {
    const v = (await runView(short.date, [byId.get(short.board)!.club]))!;
    expect(v.five).toEqual([]);
    expect(v.answer).toMatchObject({ clubOnly: true, at: null });
  });
});
