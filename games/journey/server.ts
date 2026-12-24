import { DEMONYM } from '../../src/lib/chain/demonyms';
import { leadOn, shirtOn } from '../../src/lib/run/shirts';
import { loadData } from '../../src/server/board';

/** The card of the shirt on the hook (src/lib/run/shirts.ts says which), from data/pool.json. */
/** The site's words for a nation are for a person ("a Dutchman"); beside a position the adjective reads better. */
const ADJ: Record<string, string> = { Englishman: 'English', Scot: 'Scottish', Welshman: 'Welsh', Irishman: 'Irish', Spaniard: 'Spanish', Frenchman: 'French',
  Argentine: 'Argentinian', Dutchman: 'Dutch', Dane: 'Danish', Swede: 'Swedish', Pole: 'Polish', Serb: 'Serbian', Turk: 'Turkish', 'Japanese player': 'Japanese' };
const nationOf = (id: string): string | null => {
  const w = DEMONYM[id]?.replace(/^an? /, '');
  return w ? ADJ[w] ?? w : null;
};
const POS: Record<string, string> = { GK: 'Goalkeeper', DEF: 'Defender', MID: 'Midfielder', FWD: 'Forward' };

export interface ShirtClub { id: string; name: string; apps: number }
export interface ShirtFile {
  id: string;
  name: string;
  back: string;
  no: number;
  season: string;
  /** The picture's name in public/journey/room/shirts. */
  img: string;
  position: string | null;
  /** "Ghanaian", when the site has a word for the nation. */
  nation: string | null;
  /** The club whose shirt it is, and his league games there. */
  club: ShirtClub;
  /** Every club he has played a league game for, in career order (by the year each spell ended). */
  clubs: ShirtClub[];
  /** He opens that day's Check the rumours, which this card would answer: it stays shut until that is played. */
  leads: boolean;
}

export async function shirtOfDay(date: string): Promise<ShirtFile | null> {
  const { players, clubs } = await loadData();
  const s = shirtOn(date);
  const p = players.find((x) => x.id === s.id);
  if (!p) return null;
  const list = p.clubIds
    .map((id) => ({ id, name: clubs[id]?.name ?? null, apps: p.spells?.[id]?.[0] ?? 0, last: p.spells?.[id]?.[2] ?? 9999 }))
    .filter((c): c is typeof c & { name: string } => c.name !== null && c.apps > 0 && !/ (2|II|B)$/.test(c.name)) // no reserve sides
    .sort((a, b) => a.last - b.last)
    .filter((c, i, all) => !all.slice(0, i).some((x) => x.apps === c.apps && x.last === c.last)) // one club under two ids
    .map(({ id, name, apps }) => ({ id, name, apps }));
  const club = list.find((c) => c.id === s.club);
  if (!club) return null;
  return {
    id: p.id, name: p.name, back: s.back, no: s.no, season: s.season, img: s.img,
    position: POS[p.positions[0] ?? ''] ?? null,
    nation: nationOf(p.nation),
    club, clubs: list, leads: leadOn(date) !== null,
  };
}
