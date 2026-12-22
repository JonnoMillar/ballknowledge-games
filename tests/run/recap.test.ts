import { describe, expect, it } from 'vitest';
import { POST } from '../../app/api/run/recap/route';
import { sampleAt } from '../../games/journey/sample';
import { recordOf } from '../../src/lib/run/progress';
import type { RecapRound } from '../../src/lib/run/recap';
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
      for (const r of games[t.id]!) { expect(r.you, t.id).toBeNull(); expect(r.answer.length, t.id).toBeGreaterThan(0); }
    }
  });

  it.each([74, 48])('the sample day at %i is marked as it says, with an answer of the player’s in every round', async (r) => {
    const day = sampleAt(r)!;
    expect(runScore(RUN_TASKS.map((t) => day.run.results[t.id]!.score))).toBe(r);
    const { games } = await ask({ date: day.date, games: day.kept });
    for (const t of RUN_TASKS) for (const round of games[t.id]!) expect(round.you?.length, `${t.id}: ${round.title}`).toBeGreaterThan(0);
  });

  it('Trace the link: best answers are top grades only, the obvious one stands apart', async () => {
    const link = async (kept: unknown) => (await ask({ date: '2026-12-20', games: { step: kept } })).games.step!;
    const rounds = await link(null);
    for (const r of rounds) {
      for (const a of r.answer) expect(['Sharp', 'Elite'], `${r.title}: ${a.text}`).toContain(a.note);
      expect(r.also).toMatchObject({ label: 'The obvious one' });
      expect(r.answer.map((a) => a.text)).not.toContain(r.also!.lines[0]!.text);
    }
    expect(rounds[0]!.also!.lines[0]!.text).toBe('Zlatan Ibrahimović');
    expect((await link([{ id: 'Q46896', grade: 'basic' }]))[0]!.also).toBeUndefined(); // it was the pick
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
