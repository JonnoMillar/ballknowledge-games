import { seasonLabel } from '../../../../games/season-line/lib/clubs';
import { runView } from '../../../../games/season-line/server';
import type { SeasonPick, SeasonRound, Team } from '../../../../src/lib/run/recap';
import { clubTeam, facedByName } from './pictures';
import { field, list } from './rounds';

/**
 * Read the season. `kept`: { clubs: string[], scorers?: (string | null)[] },
 * '' and null when a clock ran out. A day from before the season was given
 * holds the seasons picked instead (`seasons`, the first records one
 * `season`) and has no scorer picks. Each question is one list in `asked`.
 */
export async function seasonRounds(date: string, kept: unknown): Promise<SeasonRound[]> {
  const clubs = list(field(kept, 'clubs')) ?? [], scorers = list(field(kept, 'scorers')) ?? [];
  const one = field(kept, 'season'), seasons = list(field(kept, 'seasons')) ?? (one !== undefined ? [one] : []);
  // Closed: the game is over, so the whole board comes back. Answers that do not read are as good as not kept.
  const read = await runView(date, clubs, scorers, true), v = read ?? await runView(date, [], [], true);
  if (!v?.club || !v.answer) return [];
  const q = v.club.q ?? undefined;
  const team = async (key: string, name: string | null): Promise<Team> => {
    const c = v.table.find((x) => x?.club === key);
    return c?.q ? { ...await clubTeam(c.q, c.name), colour: c.colour } : { name: name ?? key, colour: c?.colour ?? '#3E639C' };
  };
  const out: SeasonPick = { right: false, out: true };
  const asked: SeasonPick[][] = [
    await Promise.all(v.guesses.map(async (g) => (g.club ? { team: await team(g.club, g.name), right: g.right } : out))),
    read ? seasons.slice(0, 2).map((s) => (Number.isInteger(s) ? { text: seasonLabel(s as number), right: s === v.start } : out)) : [],
    await Promise.all(v.picks.map(async (p) => (p.picked === null ? out : { face: await facedByName(p.picked, p.right ? q : undefined), right: p.right }))),
  ].filter((a) => a.length > 0);
  return [{
    kind: 'season', kept: asked.length > 0, out: false,
    club: await team(v.club.club, v.club.name), label: seasonLabel(v.start), line: v.line, games: v.games, teams: v.teams,
    top: { faces: await Promise.all(v.answer.names.slice(0, 2).map((n) => facedByName(n, q))), goals: v.answer.goals },
    asked,
  }];
}
