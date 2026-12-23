import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLUB_GAP, clashes, extendRun, problems, RECENT_SEASONS, runScore, RUN_SL_GIVEN, RUN_SL_START, type RunSlDay } from '../lib/run';
import { five, inSquad, runBoards, RUN_SEASONS, telling, type RunBoard, type Spell } from '../lib/run-boards';
import { fact } from '../lib/fact';
import { FILLED, filled, finalTable, positions } from '../lib/table';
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
  ({ id, name: id, from: 2015, to: 2020, apps: 150, goals: 30, positions: ['FWD'], views: 500_000, fame: 0.5, share: 1, began: 2008, loans: [], ...more });
const squad = [
  spell('Ace', { goals: 90 }), spell('Second', { goals: 80 }), spell('Wide', { goals: 40 }), spell('Playmaker', { positions: ['MID'], goals: 25 }),
  spell('Ten', { positions: ['MID'], goals: 24 }), spell('Reserve', { goals: 20 }), spell('Keeper', { positions: ['GK'], goals: 0, views: 900_000, fame: 0.95 }), spell('Regular', { positions: ['DEF'], goals: 1, fame: 0.72 }),
  spell('Passing', { positions: ['DEF'], goals: 0, fame: 0.7, apps: 20, from: 2016, to: 2017, share: 0.1 }), spell('Nobody', { positions: ['DEF'], goals: 0, fame: 0.1 }),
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
  it('gives a squad player who is hard but gettable, then a bigger name', () => {
    expect(five(squad, 2016, top(['Ace']), 2026)!.squad).toEqual(['Regular', 'Keeper']);
  });
  it('never offers a joint top scorer as a wrong answer, or as the clue', () => {
    const f = five(squad, 2016, top(['Ace', 'Second']), 2026)!;
    expect(f.others).not.toContain('Second');
    expect(f.squad).not.toContain('Second');
  });
  it('never gives one of the five away as a squad clue, or a name nobody could place', () => {
    const f = five(squad, 2016, top(['Ace']), 2026)!;
    for (const n of [f.scorer, ...f.others, 'Nobody']) expect(f.squad).not.toContain(n);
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
  it('each has five different names, two squad players, and no clue that is an answer', () => {
    for (const b of pool) {
      expect(new Set([b.scorer, ...b.others]).size, b.id).toBe(5);
      expect(b.top.names.some((n) => b.others.includes(n) || b.squad.includes(n)), b.id).toBe(false);
      expect(b.squad, b.id).toHaveLength(2);
      expect(new Set([b.scorer, ...b.others, ...b.squad]).size, b.id).toBe(7);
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
  it('the first squad player is less known than the second, and still one a follower has heard of', () => {
    const spells = readSpells(data.clubs);
    const fame = (b: RunBoard, n: string) => Math.max(...spells.get(b.club)!.filter((s) => s.name.startsWith(n)).map((s) => s.fame));
    const firsts = pool.map((b) => { expect(fame(b, b.squad[0]!), b.id).toBeLessThanOrEqual(fame(b, b.squad[1]!)); return fame(b, b.squad[0]!); });
    expect(Math.min(...firsts)).toBeGreaterThanOrEqual(0.35);
    expect(firsts.filter((f) => f >= 0.5 && f <= 0.9).length / firsts.length).toBeGreaterThan(0.85);
  });
  it('is the same every time it is worked out', () => {
    const spells = readSpells(data.clubs);
    const keep = new Set(run.map((d) => d.board));
    expect(runBoards(data, spells, keep)).toEqual(runBoards(data, spells, keep));
  });
});

describe('the final table', () => {
  it('has every club in its own place, in every season', () => {
    for (const s of data.seasons) finalTable(s.table).forEach((c, i) => expect(s.table[c]!.at(-1), `${s.id} ${c}`).toBe(i + 1));
  });
  it('a game after a club’s own last one still counts', () => {
    const g = (date: string, home: string, away: string, hg: number, ag: number) => ({ date, home, away, hg, ag });
    const t = positions([g('2020-01-01', 'A', 'B', 1, 0), g('2020-01-02', 'C', 'D', 0, 0), g('2020-01-03', 'D', 'C', 5, 0)], 'x');
    expect(finalTable(t)).toEqual(['D', 'A', 'C', 'B']);
  });
  it('fills from the far end in, keeps the neighbours back, and never gives the club', () => {
    for (const b of pool) {
      const t = data.seasons.find((s) => s.id === b.season)!.table, order = finalTable(t), at = order.indexOf(b.club);
      [0, 1, 2].forEach((m) => {
        const f = filled(t, b.club, m);
        expect(f, b.id).toHaveLength(FILLED[m]!);
        expect(f, b.id).not.toContain(b.club);
        for (const n of [order[at - 1], order[at + 1]]) if (n) expect(f, b.id).not.toContain(n);
        if (m) expect(f.slice(0, FILLED[m - 1])).toEqual(filled(t, b.club, m - 1));
      });
    }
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
  const wrong = Object.keys(data.seasons.find((s) => s.id === b.season)!.table).filter((c) => c !== b.club);
  const finish = finalTable(data.seasons.find((s) => s.id === b.season)!.table).indexOf(b.club) + 1;
  const names = [...new Set([b.scorer, ...b.top.names])];

  it('gives the season, the line, the finish and three clubs from the start, and nothing else', async () => {
    const v = (await runView(day.date, []))!;
    expect(v).toMatchObject({ start: b.start, level: b.level, finish, squad: [], club: null, five: [], answer: null });
    expect(v.table).toHaveLength(20);
    expect(v.table.filter(Boolean)).toHaveLength(3);
    expect(v).not.toHaveProperty('rival');
    expect(v.line).toHaveLength(v.games);
    expect(v.clubs.map((c) => c.club).sort()).toEqual(Object.keys(data.seasons.find((s) => s.id === b.season)!.table).sort());
  });
  it('a miss earns the squad player, a second the bigger name', async () => {
    expect((await runView(day.date, [wrong[0]]))!.squad).toEqual(b.squad.slice(0, 1));
    expect((await runView(day.date, ['']))!.squad).toEqual(b.squad.slice(0, 1));
    const two = (await runView(day.date, [wrong[0], wrong[1]]))!;
    expect(two.squad).toEqual(b.squad);
    expect(two.club).toBeNull();
  });
  it('a wrong guess drops into its real place, a miss fills more, and the club’s own stays empty until it is known', async () => {
    const order = finalTable(data.seasons.find((s) => s.id === b.season)!.table);
    // Its neighbour: never one of the places filled in for free.
    const near = order[finish - 2] ?? order[finish]!;
    let had = 3;
    for (const clubs of [[near], [near, ''], [near, wrong.find((c) => c !== near)!]]) {
      const v = (await runView(day.date, clubs))!;
      v.table.forEach((c, i) => { if (c) expect(c.club).toBe(order[i]); });
      expect(v.table[order.indexOf(near)]).toMatchObject({ club: near });
      expect(v.table[finish - 1]).toBeNull();
      const n = v.table.filter(Boolean).length;
      expect(n).toBeGreaterThanOrEqual(had);
      had = n;
    }
    expect((await runView(day.date, [b.club]))!.table.map((c) => c?.club)).toEqual(order);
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
