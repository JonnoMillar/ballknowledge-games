import { dayNumber } from '../../src/lib/daily';
import { DEMONYM } from '../../src/lib/chain/demonyms';
import { loadData } from '../../src/server/board';

/**
 * The shirt of the day: a shirt its player is known for, one a day, round and round. A new one is a line in SHIRTS: who,
 * which club, the number, what the back says, and the colours (body, sleeves, lettering). Plain bodies only for now: the
 * blank shirt has two colour masks, so no stripes or hoops. Everything else on the card comes from data/pool.json.
 */
export interface Kit { body: string; sleeve: string; text: string }
interface ShirtRow extends Kit { id: string; club: string; no: number; back: string }

const row = (id: string, club: string, no: number, back: string, body: string, sleeve = body, text = '#FFFFFF'): ShirtRow => ({ id, club, no, back, body, sleeve, text });
const RED = '#C8102E', SKY = '#6CB0E3', BLUE = '#1546A0', WHITE = '#F7F6F2', NAVY = '#14213F', CLARET = '#7A1436';

export const SHIRTS: readonly ShirtRow[] = [
  row('Q59306386', 'Q9617', 7, 'SAKA', '#D3101F', '#FFFFFF'),
  row('Q28967995', 'Q50602', 9, 'HAALAND', SKY),
  row('Q26704890', 'Q18747', 20, 'BOWEN', CLARET, SKY),
  row('Q1354960', 'Q1130849', 11, 'M. SALAH', RED),
  row('Q66241169', 'Q8682', 5, 'BELLINGHAM', WHITE, WHITE, NAVY),
  row('Q6147586', 'Q19481', 9, 'VARDY', BLUE),
  row('Q16056053', 'Q18711', 10, 'GREALISH', CLARET, SKY),
  row('Q439722', 'Q18741', 7, 'SON', WHITE, WHITE, NAVY),
  row('Q99760796', 'Q9616', 10, 'PALMER', BLUE),
  row('Q133903', 'Q1130849', 4, 'VIRGIL', RED),
  row('Q357984', 'Q50602', 17, 'DE BRUYNE', SKY),
  row('Q214204', 'Q9616', 10, 'HAZARD', BLUE),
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
  kit: Kit;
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
    id: p.id, name: p.name, back: s.back, no: s.no, kit: { body: s.body, sleeve: s.sleeve, text: s.text },
    position: POS[p.positions[0] ?? ''] ?? null,
    nation: nationOf(p.nation),
    club, clubs: list,
  };
}
