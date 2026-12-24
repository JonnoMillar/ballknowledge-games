import { readFile } from 'node:fs/promises';
import { teamMark } from '../../../../games/bluff/lib/team';
import type { Player } from '../../../../src/lib/chemistry/types';
import { clubColour, NEUTRAL, signatureClub } from '../../../../src/lib/club-colours';
import { shortClubName } from '../../../../src/lib/club-names';
import { clubView } from '../../../../src/lib/clubs';
import type { Face, Team } from '../../../../src/lib/run/recap';
import { loadData } from '../../../../src/server/board';

/** Faces and crests for the Report: the pool's players and clubs as the page draws them. */

/** Under anyone whose club has no colour on file: the site's ink is mud on the navy board. */
const PLAIN = '#3E639C';
const colour = (club: string | undefined) => { const c = clubColour(club); return c === NEUTRAL ? PLAIN : c; };

export async function faceOf(p: Player | undefined, name: string, ground?: string): Promise<Face> {
  const { images } = await loadData();
  return { name: p?.name ?? name, image: (p && images[p.id]) ?? null, ground: ground ?? (p ? colour(signatureClub(p)) : PLAIN) };
}

let names: Promise<Map<string, Player | null>> | null = null;
/** Someone the games know only by name (a scorer): their face when one player in the pool has that name, never a guess between two. */
export async function facedByName(name: string, club?: string): Promise<Face> {
  const { players } = await loadData();
  names ??= Promise.resolve(players.reduce((m, p) => m.set(p.name, m.has(p.name) ? null : p), new Map<string, Player | null>()));
  const one = (await names).get(name) ?? (club ? players.find((p) => p.name === name && p.clubIds.includes(club)) : undefined);
  return faceOf(one ?? undefined, name);
}

export async function clubTeam(id: string, name?: string): Promise<Team> {
  const { clubs } = await loadData(), rec = clubs[id];
  return { name: name ?? shortClubName(rec?.name ?? id), club: { id, view: rec ? clubView(rec) : { name: name ?? id } }, colour: colour(id) };
}

let english: Promise<Map<string, string>> | null = null;
/** The Premier League's clubs by both names Read the season holds for them ("West Ham", "West Ham United"). */
const inEngland = () => english ??= readFile('games/season-line/data/seasons.json', 'utf8').then((s) => {
  const { clubs } = JSON.parse(s) as { clubs: Record<string, { name: string; q: string | null }> };
  return new Map(Object.entries(clubs).flatMap(([key, c]) => (c.q ? [[key, c.q], [c.name, c.q]] as [string, string][] : [])));
});
const ALSO: Record<string, string> = { 'AC Milan': 'Milan', 'West Bromwich Albion': 'West Brom', 'Wolverhampton Wanderers': 'Wolves' };

/** Buyers abroad that neither list above names, for the deal beside a value. */
const ABROAD: Record<string, string> = { Galatasaray: 'Q495299', Benfica: 'Q131499', 'Fenerbahçe': 'Q19648', 'RB Leipzig': 'Q702455', 'Los Angeles FC': 'Q18380286', 'Sporting CP': 'Q75729', 'Real Betis': 'Q8723', Napoli: 'Q2641', Marseille: 'Q132885' };

/** A side by the name its match gives it. */
export async function teamByName(name: string): Promise<Team> {
  const called = ALSO[name] ?? name, mark = teamMark(called), id = mark?.kind === 'club' ? mark.id : mark ? undefined : (await inEngland()).get(called) ?? ABROAD[called];
  return id ? clubTeam(id, name) : { name, ...(mark ? { flag: mark.id } : {}), colour: PLAIN };
}
