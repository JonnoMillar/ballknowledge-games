import type { Category } from './rules';

/** Category names, and the two ends of each line. */
export const LABEL: Record<Category, string> = { age: 'Age', height: 'Height', apps: 'Apps', goals: 'Goals', clubs: 'Clubs', rating: 'FIFA', followers: 'Instagram' };
export const ENDS: Record<Category, [string, string]> = {
  age: ['Youngest', 'Oldest'],
  height: ['Shortest', 'Tallest'],
  apps: ['Fewest', 'Most'],
  goals: ['Fewest', 'Most'],
  clubs: ['Fewest', 'Most'],
  rating: ['Lowest', 'Highest'],
  followers: ['Fewest', 'Most'],
};
/** What a count counts, said beside the name: games are at the day's club, goals and clubs are the whole career. */
export const OF: Partial<Record<Category, (club: string) => string>> = { apps: (club) => `in the league for ${club}`, goals: () => 'in the league, whole career', clubs: () => 'in their career' };
/** Years old on `on` (YYYY-MM-DD), from the age value: days since 1970 to the birth date, negated. */
export function yearsOld(v: number, on: string): number {
  const born = new Date(-v * 86400000), [y, m, d] = on.split('-').map(Number) as [number, number, number];
  const had = m > born.getUTCMonth() + 1 || (m === born.getUTCMonth() + 1 && d >= born.getUTCDate());
  return y - born.getUTCFullYear() - (had ? 0 : 1);
}
/** How each category reads on a card once its values are in; `on` is the puzzle's day, which an age is counted to. */
export function shown(cat: Category, v: number, on: string): { big: string; unit: string } {
  switch (cat) {
    case 'age': return { big: String(yearsOld(v, on)), unit: 'yrs' };
    case 'height': return { big: String(v), unit: 'cm' };
    case 'apps': return { big: String(v), unit: v === 1 ? 'game' : 'games' };
    case 'goals': return { big: String(v), unit: v === 1 ? 'goal' : 'goals' };
    case 'clubs': return { big: String(v), unit: v === 1 ? 'club' : 'clubs' };
    case 'rating': return { big: String(v), unit: 'OVR' };
    case 'followers': return { big: v.toLocaleString('en-GB', { notation: 'compact', maximumFractionDigits: 2 }), unit: 'followers' };
  }
}
