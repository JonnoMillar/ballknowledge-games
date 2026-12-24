import { dayNumber } from '../daily';

/**
 * The shirt on the room's hook, one a day: a shirt its player is known for. The room (games/journey) hangs it, and the day a
 * cult shirt first goes up its player opens Check the rumours (games/itk), so both read it from here. A new one is a line in
 * CULT, its picture (public/journey/room/shirts/<img>.webp, made as design-drafts/room/README.md says) and its career in
 * games/itk/lib/leads.ts.
 */
export interface ShirtRow { id: string; club: string; no: number; back: string; season: string; img: string }
const row = (id: string, club: string, no: number, back: string, season: string, img = back.toLowerCase().replace(/ /g, '-')): ShirtRow => ({ id, club, no, back, season, img });

/** The first ones, on show 23 to 25 December 2026. Kept so those days still show what they showed. */
export const FIRST_SHIRTS: readonly ShirtRow[] = [
  row('Q59306386', 'Q9617', 7, 'SAKA', '2023/24'),
  row('Q28967995', 'Q50602', 9, 'HAALAND', '2022/23'),
  row('Q26704890', 'Q18747', 20, 'BOWEN', '2022/23'),
];
/** The players you had forgotten, round and round from CULT_FROM. */
export const CULT: readonly ShirtRow[] = [
  row('Q376247', 'Q18747', 27, 'PAYET', '2015/16'),
  row('Q1928', 'Q18716', 10, 'BEN ARFA', '2012/13'),
  row('Q15044053', 'Q18716', 10, 'SAINT-MAXIMIN', '2021/22'),
  row('Q350616', 'Q18723', 7, 'TAARABT', '2011/12'),
  row('Q4022527', 'Q19467', 10, 'BOLASIE', '2015/16'),
  row('Q370339', 'Q18659', 10, 'WILFRIED', '2013/14'),
  row('Q366753', 'Q18721', 22, 'PUKKI', '2019/20'),
  row('Q4254043', 'Q1130849', 27, 'ORIGI', '2018/19'),
  row('Q60326', 'Q18711', 20, 'BENTEKE', '2012/13'),
  row('Q252190', 'Q18736', 22, 'SHAQIRI', '2015/16'),
  row('Q310612', 'Q19481', 20, 'OKAZAKI', '2015/16'),
  row('Q10725', 'Q2714', 9, 'DEENEY', '2015/16'),
];
export const CULT_FROM = '2026-12-26';

const FIRST = '2026-12-23';
const round = (n: number, of: number) => ((n % of) + of) % of;

export const shirtOn = (date: string): ShirtRow => date < CULT_FROM
  ? FIRST_SHIRTS[round(dayNumber(date) - dayNumber(FIRST), FIRST_SHIRTS.length)]!
  : CULT[(dayNumber(date) - dayNumber(CULT_FROM)) % CULT.length]!;

/** The shirt whose player opens that day's Check the rumours: each once, its first time up. Null on any other day. */
export const leadOn = (date: string): ShirtRow | null => (date < CULT_FROM ? null : CULT[dayNumber(date) - dayNumber(CULT_FROM)] ?? null);

export const shirtPicture = (img: string) => `/journey/room/shirts/${img}.webp`;
