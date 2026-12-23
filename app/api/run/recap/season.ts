import { seasonLabel } from '../../../../games/season-line/lib/clubs';
import { RUN_GUESSES, SEASON_PICKS } from '../../../../games/season-line/lib/run';
import { runView } from '../../../../games/season-line/server';
import type { SeasonPick, SeasonRound, Team } from '../../../../src/lib/run/recap';
import { clubTeam, facedByName } from './pictures';
import { field, list } from './rounds';

/**
 * Read the season. `kept`: { clubs: string[], seasons: (number | null)[] },
 * '' and null when a clock ran out; the first records held one `season`.
 * What was not used is filled with misses, so the view comes back over.
 * On its own because its rules are changing: whatever the game asks for,
 * each question is one list in `asked` and the Report draws it as it comes.
 */
export async function seasonRounds(date: string, kept: unknown): Promise<SeasonRound[]> {
  const clubs = list(field(kept, 'clubs')), one = field(kept, 'season');
  const seasons = list(field(kept, 'seasons')) ?? (one !== undefined ? [one] : null);
  const fill = (xs: unknown[] | null, n: number, miss: unknown) => [...(xs ?? []), ...Array<unknown>(n).fill(miss)].slice(0, n);
  const mine = await runView(date, fill(clubs, RUN_GUESSES, ''), fill(seasons, SEASON_PICKS, null));
  const v = mine ?? await runView(date, fill(null, RUN_GUESSES, ''), fill(null, SEASON_PICKS, null));
  if (!v?.club || !v.season) return [];
  const team = async (key: string): Promise<Team> => {
    const c = v.clubs.find((x) => x.club === key);
    return c?.q ? { ...await clubTeam(c.q, c.name), colour: c.colour } : { name: c?.name ?? key, colour: c?.colour ?? '#3E639C' };
  };
  const named: SeasonPick[] = !mine || !clubs ? [] : await Promise.all(v.guesses.slice(0, clubs.length).map(async (g) => (g.club ? { team: await team(g.club), right: g.right } : { right: false, out: true })));
  const dated: SeasonPick[] = !mine || !seasons ? [] : v.picks.slice(0, seasons.length).map((p) => (p.picked === null ? { right: false, out: true } : { text: seasonLabel(p.picked), right: p.picked === v.season!.start }));
  const asked = [named, dated].filter((a) => a.length > 0), { top } = v.hints;
  return [{
    kind: 'season', kept: asked.length > 0, out: false,
    club: await team(v.club.club), label: seasonLabel(v.season.start), line: v.line, games: v.games, teams: v.teams,
    top: top ? { faces: await Promise.all(top.names.slice(0, 2).map((n) => facedByName(n, v.club!.q ?? undefined))), goals: top.goals } : null,
    asked,
  }];
}
