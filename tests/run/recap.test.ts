import { describe, expect, it } from 'vitest';
import { POST } from '../../app/api/run/recap/route';
import { sampleAt } from '../../games/journey/sample';
import { recordOf } from '../../src/lib/run/progress';
import type { LinkRound, MoleRound, OrderRound, RecapRound, RumoursRound, ShotRound } from '../../src/lib/run/recap';
import { reportValue, runScore } from '../../src/lib/run/score';
import { RUN_TASKS } from '../../src/lib/run/tasks';

const ask = async (body: unknown) => {
  const res = await POST(new Request('http://x/', { method: 'POST', body: JSON.stringify(body) }));
  return { status: res.status, games: (await res.json()) as Record<string, RecapRound[]> };
};

describe('the Report’s rounds', () => {
  it('sends back only the games it is asked for', async () => {
    const { games } = await ask({ date: '2026-12-20', games: { pin: null } });
    expect(Object.keys(games)).toEqual(['pin']);
  });

  it('gives every game’s answers when the player’s own were not kept', async () => {
    const { games } = await ask({ date: '2026-12-20', games: Object.fromEntries(RUN_TASKS.map((t) => [t.id, null])) });
    for (const t of RUN_TASKS) {
      expect(games[t.id]?.length, t.id).toBeGreaterThan(0);
      for (const r of games[t.id]!) expect(r.kept, t.id).toBe(false);
    }
  });

  it.each([74, 48])('the sample day at %i is marked as it says, with the player’s answers in every round', async (r) => {
    const day = sampleAt(r)!;
    expect(runScore(RUN_TASKS.map((t) => day.run.results[t.id]!.score))).toBe(r);
    const { games } = await ask({ date: day.date, games: day.kept });
    for (const t of RUN_TASKS) for (const round of games[t.id]!) expect(round.kept, t.id).toBe(true);
    // A link’s marks are the game’s: what "worth" on the Report counts from.
    const links = games.step as LinkRound[];
    expect(links.reduce((n, l) => n + (l.mine?.mark ?? 0), 0) / links.length).toBeCloseTo(day.run.results.step!.score, 0);
  });

  it('marks the player’s answers against the truth', async () => {
    const day = sampleAt(74)!, { games } = await ask({ date: day.date, games: day.kept });
    const [first, second] = games.spoofed as RumoursRound[];
    expect(first).toMatchObject({ fake: 3, picks: [3], real: { name: 'Roma' } });
    expect(second).toMatchObject({ fake: 2, picks: [0, 2], real: { name: 'Nottingham Forest' } });
    const [xi] = games.mole as MoleRound[];
    expect(xi).toMatchObject({ at: [2, 0], real: { name: 'Marcelo Brozović' }, taps: [{ at: [2, 0], right: true }], team: { flag: 'hr' } });
    expect(xi!.lines[2]![0]!.name).toBe('Milan Badelj');
    expect(xi!.lines.flat()).toHaveLength(11);
    const [age] = games.order as OrderRound[];
    expect(age!.line.map((p) => p.value)).toEqual(['2002', '1997', '1995', '1993', '1985']);
    expect([...age!.mine!].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(games.season![0]).toMatchObject({ club: { name: 'West Ham United' }, label: '2025/26', asked: [[{ right: false }, { right: true }], [{ text: '2025/26', right: true }]] });
  });

  it('every side in Log the shot has its crest or flag', async () => {
    for (const date of ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']) {
      for (const r of (await ask({ date, games: { pin: null } })).games.pin as ShotRound[]) for (const t of r.teams) expect(t.club ?? t.flag, `${date} ${t.name}`).toBeDefined();
    }
  });

  it('Trace the link: best answers are top grades only, the obvious one stands apart', async () => {
    const link = async (kept: unknown) => (await ask({ date: '2026-12-20', games: { step: kept } })).games.step as LinkRound[];
    const rounds = await link(null);
    for (const r of rounds) {
      for (const a of r.best) expect(['sharp', 'elite'], a.face.name).toContain(a.grade);
      expect(r.best.map((a) => a.id)).not.toContain(r.obvious!.id);
    }
    expect(rounds[0]!.obvious!.face.name).toBe('Zlatan Ibrahimović');
    expect((await link([{ id: 'Q46896', grade: 'basic' }]))[0]!.obvious).toBeNull(); // it was the pick
  });

  it('survives anything a browser might send', async () => {
    for (const junk of [7, 'x', {}, [], [null, 3], { xis: 4 }, { lines: [[9, -1, 'a']] }, { clubs: 1, seasons: {} }, [[{ index: 99 }]], [{ id: '__proto__', grade: 'constructor' }]]) {
      const { status, games } = await ask({ date: '2026-12-20', games: Object.fromEntries(RUN_TASKS.map((t) => [t.id, junk])) });
      expect(status).toBe(200);
      for (const t of RUN_TASKS) expect(games[t.id]?.length, `${t.id} ${JSON.stringify(junk)}`).toBeGreaterThan(0);
    }
    expect((await ask(null)).status).toBe(400);
    expect((await ask({ date: 'today', games: {} })).status).toBe(400);
  });
});

describe('the record', () => {
  it('counts every filed run, and the streak only days played on the day', () => {
    const run = (finishedOn: string, score?: number) => ({ results: {}, finishedOn, score });
    const rec = recordOf({ '2026-12-20': run('2026-12-20', 50), '2026-12-21': run('2026-12-21', 85), '2026-12-10': run('2026-12-21', 60), '2026-12-22': { results: {} } }, '2026-12-22');
    expect(rec).toMatchObject({ streak: 2, played: 3, best: reportValue(85) });
    expect(rec.average).toBeCloseTo((reportValue(50) + reportValue(85) + reportValue(60)) / 3, 6);
    expect(recordOf({}, '2026-12-22')).toEqual({ streak: 0, played: 0, average: 0, best: 0 });
  });
});
