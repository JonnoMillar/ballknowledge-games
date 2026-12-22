import { readFile } from 'node:fs/promises';
import { cardPoints, judge, type Ruler, type Views } from '../../../games/step/lib/rules';
import { loadData } from '../../../src/server/board';
import { clubView, type ClubView } from '../../../src/lib/clubs';
import { clubColour, signatureClub } from '../../../src/lib/club-colours';
import type { Grade } from '../../../src/lib/chain/grade';
import type { PortraitImage } from '../../../src/lib/portraits';

export interface DraftClub { id: string; club: ClubView }
export interface DraftPick { id: string; name: string; grade: Grade | null; points: number; via: DraftClub | null; games: [number, number] | null }
export interface Draft { given: { id: string; name: string; image: PortraitImage | null; ground: string }; club: DraftClub; picks: DraftPick[]; miss: DraftPick }

/** One real question, Eden Hazard to AC Milan, and a real answer at each grade, judged by the game's own rule. */
const GIVEN = 'Q214204', CLUB = 'Q1543';
const PICKS = ['Q1911', 'Q210453', 'Q18616995', 'Q15063275', 'Q138075'], MISS = 'Q969725';

export async function traceDraft(): Promise<Draft> {
  const [{ players, byId, images, clubs }, views, ruler] = await Promise.all([
    loadData(),
    readFile('data/player-views.json', 'utf8').then((s) => JSON.parse(s) as Views),
    readFile('games/step/data/ruler.json', 'utf8').then((s) => JSON.parse(s) as Ruler),
  ]);
  const club = (id: string): DraftClub => ({ id, club: clubView(clubs[id]!) });
  const given = byId.get(GIVEN)!, members = players.filter((p) => p.clubIds.includes(CLUB));
  const pick = (id: string): DraftPick => {
    const p = byId.get(id)!, j = judge(p, given, CLUB, members, views, ruler);
    const spells = p.spells as Record<string, readonly (number | null)[]> | undefined;
    const games = j.via ? [spells?.[j.via]?.[0], spells?.[CLUB]?.[0]] : null;
    return {
      id, name: p.name, grade: j.held ? j.grade : null, points: j.held && j.grade ? cardPoints(j.grade, j.depth) : 0,
      via: j.via ? club(j.via) : null, games: games && games.every((g) => typeof g === 'number') ? games as [number, number] : null,
    };
  };
  return {
    given: { id: given.id, name: given.name, image: images[GIVEN] ?? null, ground: clubColour(signatureClub(given)) },
    club: club(CLUB), picks: PICKS.map(pick), miss: pick(MISS),
  };
}
