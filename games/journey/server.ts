import { dayNumber } from '../../src/lib/daily';
import { DEMONYM } from '../../src/lib/chain/demonyms';
import type { Player } from '../../src/lib/chemistry/types';
import { loadData } from '../../src/server/board';

/**
 * The shirt on the chair: claret and blue stripes, so it is always a Barcelona shirt, and the name on its back is a
 * real player who barely wore it. Each day, one from the pool with a short, finished Barcelona spell (1 to 15 games,
 * ended 2010-2025, so the 16-26 audience knows the era and a spell still running never shows) who is known but not a star. All from data/pool.json: no hand upkeep.
 */
const BARCA = 'Q7156';
const POS: Record<string, string> = { GK: 'Goalkeeper', DEF: 'Defender', MID: 'Midfielder', FWD: 'Forward' };

export interface ShirtClub { id: string; name: string; apps: number | null; last: number | null }
export interface ShirtFile {
  id: string;
  name: string;
  /** What goes on the back: the surname, as kits print it. */
  back: string;
  position: string | null;
  /** "A Ghanaian" when the site has a word for the nation, else null. */
  nation: string | null;
  /** The Barcelona spell: games and the season it ended. */
  barca: { apps: number; last: number };
  /** Every club in the pool for him, in career order (by the year each spell ended). */
  clubs: ShirtClub[];
  photo: { url: string; fit: string; club?: string } | null;
}

const eligible = (p: Player): boolean => {
  const s = p.spells?.[BARCA];
  return !!s && s[0] !== null && s[0] >= 1 && s[0] <= 15 && (s[2] ?? 0) >= 2010 && (s[2] ?? 9999) <= 2025
    && p.fame.value >= 30 && p.fame.value <= 75 && p.clubIds.length >= 3;
};

/** The surname as a kit prints it: the last word of the name, or the name itself for a one-word name. */
export const backName = (name: string): string => (name.trim().split(/\s+/).at(-1) ?? name).toUpperCase();

let order: Player[] | null = null;

export async function shirtOfDay(date: string): Promise<ShirtFile | null> {
  const { players, clubs, images } = await loadData();
  order ??= players.filter(eligible).sort((a, b) => a.id.localeCompare(b.id, 'en'));
  if (order.length === 0) return null;
  // A fixed shuffle stride so neighbouring days are not neighbouring ids.
  const p = order[(Math.abs(dayNumber(date)) * 37) % order.length]!;
  const s = p.spells![BARCA]!;
  const list: ShirtClub[] = p.clubIds
    .map((id) => ({ id, name: clubs[id]?.name ?? id, apps: p.spells?.[id]?.[0] ?? null, last: p.spells?.[id]?.[2] ?? null }))
    // Spells carry only the year each ended, so a tie (a loan out the same season) puts Barcelona first: he left it.
    .sort((a, b) => (a.last ?? 9999) - (b.last ?? 9999) || (a.id === BARCA ? -1 : b.id === BARCA ? 1 : 0));
  const img = images[p.id];
  return {
    id: p.id,
    name: p.name,
    back: backName(p.name),
    position: POS[p.positions[0] ?? ''] ?? null,
    nation: DEMONYM[p.nation] ? DEMONYM[p.nation]!.replace(/^an? /, '').replace(/^\w/, (c) => c.toUpperCase()) : null,
    barca: { apps: s[0]!, last: s[2]! },
    clubs: list,
    photo: img ? { url: img.url, fit: img.fit, ...(img.club ? { club: img.club } : {}) } : null,
  };
}
