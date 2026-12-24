import { drama } from './drama';

export const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const games = (n: number) => `${n} ${n === 1 ? 'game' : 'games'}`;

/**
 * One true line about a finished season, read off the table alone: the turn
 * the season took. `before` is where the club finished the year before, null
 * when it was not in the Premier League.
 */
export function fact(line: readonly number[], teams: number, before: number | null): string {
  const n = line.length, end = line[n - 1]!, { stories } = drama(line, teams, null);
  const has = (s: (typeof stories)[number]) => stories.includes(s);
  const drop = teams - 3;
  const top = line.filter((p) => p === 1).length, under = line.filter((p) => p > drop).length;
  const down = end > drop;
  /** The worst (or best) place held after the first ten games, and the last game it was held after. */
  const settled = line.slice(9);
  const worst = Math.max(...settled), best = Math.min(...settled);
  /** The first weeks, past the very first game, when a big club at the bottom is still a story. */
  const early = line.slice(1, 9), low = Math.max(...early), high = Math.min(...early);
  const after = (p: number) => line.lastIndexOf(p) + 1;

  if (before !== null && before - end >= 8) return `${end === 1 ? 'Champions' : `Finished ${ord(end)}`}, a year after finishing ${ord(before)}.`;
  if (before !== null && end - before >= 8) return `${before === 1 ? 'Champions' : ord(before)} the year before. ${down ? 'Relegated' : `Finished ${ord(end)}`}.`;
  // The first week's table is half played, so "every game" is never claimed.
  if (end === 1 && top >= n - 2) return 'Champions, and top nearly all season.';
  if (end === 1) return worst > 3 ? `${ord(worst)} after ${games(after(worst))}, and still champions.` : `Champions. Top after ${top} of the ${n} games.`;
  if (has('chase')) return `Top after ${top} of the ${n} games, and finished ${ord(end)}.`;
  if (down && high <= 3 && best > high) return `${ord(high)} after ${games(early.lastIndexOf(high) + 2)}, and still went down.`;
  if (down && best <= teams / 2) return `${ord(best)} after ${games(after(best))}, and still went down.`;
  if (down) return under >= 10 ? `In the bottom three after ${under} of the ${n} games. Relegated.` : `In the bottom three after only ${under} of the ${n} games. Relegated.`;
  if (has('escape')) return `In the bottom three after ${under} of the ${n} games, and stayed up.`;
  if (low > drop && end <= 6) return `${ord(low)} after ${games(early.lastIndexOf(low) + 2)}, and finished ${ord(end)}.`;
  if (high === 1 && end > 6) return `Top after ${games(early.lastIndexOf(1) + 2)}, and ${down ? 'went down' : `finished ${ord(end)}`}.`;
  if (worst - end >= 5) return `${ord(worst)} after ${games(after(worst))}, and finished ${ord(end)}.`;
  if (end - best >= 5) return `${ord(best)} after ${games(after(best))}, and finished ${ord(end)}.`;
  if (before !== null && Math.abs(before - end) >= 3) return `Finished ${ord(end)}, ${end < before ? 'up' : 'down'} from ${ord(before)} the year before.`;
  return worst === end ? `Finished ${ord(end)}, their lowest place after the first nine games.` : `Finished ${ord(end)}, and never below ${ord(worst)} after the first nine games.`;
}
