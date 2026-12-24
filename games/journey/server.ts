import { dayNumber } from '../../src/lib/daily';
import { DEMONYM } from '../../src/lib/chain/demonyms';
import { loadData } from '../../src/server/board';

/**
 * The shirt of the day: a shirt its player is known for, one a day, round and round. A new one is a line in SHIRTS (who,
 * which club, the number, what the back says, the season) and its picture, public/journey/room/shirts/<img>.webp: the back
 * of the real shirt on the same hanger, made as design-drafts/room/README.md says. The card comes from data/pool.json.
 */
interface ShirtRow { id: string; club: string; no: number; back: string; season: string; img: string }
const row = (id: string, club: string, no: number, back: string, season: string, img = back.toLowerCase().replace(/ /g, '-')): ShirtRow => ({ id, club, no, back, season, img });

export const SHIRTS: readonly ShirtRow[] = [
  row('Q59306386', 'Q9617', 7, 'SAKA', '2023/24'),
  row('Q28967995', 'Q50602', 9, 'HAALAND', '2022/23'),
  row('Q26704890', 'Q18747', 20, 'BOWEN', '2022/23'),
  row('Q1354960', 'Q1130849', 11, 'M. SALAH', '2019/20', 'salah'),
  row('Q66241169', 'Q8682', 5, 'BELLINGHAM', '2023/24'),
  row('Q6147586', 'Q19481', 9, 'VARDY', '2015/16'),
  row('Q16056053', 'Q18711', 10, 'GREALISH', '2019/20'),
  row('Q439722', 'Q18741', 7, 'SON', '2021/22'),
  row('Q99760796', 'Q9616', 10, 'PALMER', '2025/26'),
  row('Q133903', 'Q1130849', 4, 'VIRGIL', '2024/25'),
  row('Q357984', 'Q50602', 17, 'DE BRUYNE', '2019/20'),
  row('Q214204', 'Q9616', 10, 'HAZARD', '2016/17'),
];
/** The day the first row hangs up. */
const FIRST = '2026-12-23';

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
}

export async function shirtOfDay(date: string): Promise<ShirtFile | null> {
  const { players, clubs } = await loadData();
  const n = SHIRTS.length, s = SHIRTS[(((dayNumber(date) - dayNumber(FIRST)) % n) + n) % n]!;
  const p = players.find((x) => x.id === s.id);
  if (!p) return null;
  const list = p.clubIds
    .map((id) => ({ id, name: clubs[id]?.name ?? null, apps: p.spells?.[id]?.[0] ?? 0, last: p.spells?.[id]?.[2] ?? 9999 }))
    .filter((c): c is typeof c & { name: string } => c.name !== null && c.apps > 0 && !/ (2|II|B)$/.test(c.name)) // no reserve sides
    .sort((a, b) => a.last - b.last)
    .map(({ id, name, apps }) => ({ id, name, apps }));
  const club = list.find((c) => c.id === s.club);
  if (!club) return null;
  return {
    id: p.id, name: p.name, back: s.back, no: s.no, season: s.season, img: s.img,
    position: POS[p.positions[0] ?? ''] ?? null,
    nation: nationOf(p.nation),
    club, clubs: list,
  };
}
