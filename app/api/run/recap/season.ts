import { seasonLabel } from '../../../../games/season-line/lib/clubs';
import { RUN_GUESSES, SEASON_PICKS } from '../../../../games/season-line/lib/run';
import { runView } from '../../../../games/season-line/server';
import { OUT_OF_TIME, type RecapRound } from '../../../../src/lib/run/recap';
import { field, list } from './rounds';

const TH = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/**
 * Read the season. `kept`: { clubs: string[], seasons: (number | null)[] },
 * '' and null when a clock ran out; the first records held one `season`.
 * What was not used is filled with misses, so the view comes back over.
 * On its own because its rules are changing: whatever the game asks for,
 * each question is one round here and the Report draws it as it comes.
 */
export async function seasonRounds(date: string, kept: unknown): Promise<RecapRound[]> {
  const clubs = list(field(kept, 'clubs')), one = field(kept, 'season');
  const seasons = list(field(kept, 'seasons')) ?? (one !== undefined ? [one] : null);
  const fill = (xs: unknown[] | null, n: number, miss: unknown) => [...(xs ?? []), ...Array<unknown>(n).fill(miss)].slice(0, n);
  const over = [fill(clubs, RUN_GUESSES, ''), fill(seasons, SEASON_PICKS, null)] as const;
  const mine = await runView(date, ...over);
  const v = mine ?? await runView(date, fill(null, RUN_GUESSES, ''), fill(null, SEASON_PICKS, null));
  if (!v?.club || !v.season) return [];
  const name = (c: string) => v.clubs.find((x) => x.club === c)?.name ?? c;
  const place = v.line.length >= v.games ? v.line.at(-1) : undefined;
  return [
    {
      title: 'The club',
      you: mine && clubs?.length ? v.guesses.slice(0, clubs.length).map((g) => (g.club ? { text: name(g.club), ok: g.right } : OUT_OF_TIME)) : null,
      answer: [{ text: v.club.name }],
      fact: v.hints.top ? `Top scorer: ${v.hints.top.names.join(' and ')}, ${v.hints.top.goals} goals.` : undefined,
    },
    {
      title: 'The season',
      you: mine && seasons?.length ? v.picks.slice(0, seasons.length).map((p) => (p.picked === null ? OUT_OF_TIME : { text: seasonLabel(p.picked), ok: p.picked === v.season!.start })) : null,
      answer: [{ text: seasonLabel(v.season.start) }],
      fact: [place ? `They finished ${TH(place)}.` : null, `${v.season.championName} won the league.`].filter(Boolean).join(' '),
    },
  ];
}
