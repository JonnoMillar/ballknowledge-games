import type { RecapRound } from '../../../../src/lib/run/recap';
import { RUN_TASKS, type TaskId } from '../../../../src/lib/run/tasks';
import { moleRounds, orderRounds, pinRounds, spoofedRounds } from './rounds';
import { seasonRounds } from './season';
import { stepRounds } from './step';

/**
 * The Report's log for the games the player has finished: each round's right
 * answer beside theirs. The page sends what it kept for those games and no
 * others (null: finished, answers not kept), and nothing comes back for a
 * game it did not send. The body is public input: checked, never trusted.
 * No more is told here than each game's own route tells once a round is over.
 */
const BUILD: Record<TaskId, (date: string, kept: unknown) => Promise<RecapRound[]>> = {
  spoofed: spoofedRounds, step: stepRounds, pin: pinRounds, mole: moleRounds, order: orderRounds, season: seasonRounds,
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { date?: unknown; games?: unknown } | null;
  if (!body || typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || !body.games || typeof body.games !== 'object') {
    return Response.json({ error: 'bad request' }, { status: 400 });
  }
  const { date } = body, games = body.games as Partial<Record<TaskId, unknown>>;
  const out = await Promise.all(RUN_TASKS.filter((t) => t.id in games).map(async ({ id }) => {
    // One game that cannot be read (a changed schedule, a record from another version) never costs the others.
    const rounds = await BUILD[id](date, games[id]).catch(() => []);
    return [id, rounds] as const;
  }));
  return Response.json(Object.fromEntries(out.filter(([, r]) => r.length > 0)));
}
