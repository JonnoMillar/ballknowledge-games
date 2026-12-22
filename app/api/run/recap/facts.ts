import { loadData } from '../../../../src/server/board';
import { shortClubName } from '../../../../src/lib/club-names';

let now: Promise<number> | null = null;
/** The year the pool was fetched: a stint still going ends in it (a few rows carry a contract's end instead, years ahead). */
const poolYear = () => now ??= loadData().then(({ players }) => {
  const seen = new Map<number, number>();
  for (const p of players) for (const s of Object.values(p.spells ?? {})) if (s[2] !== null) seen.set(s[2], (seen.get(s[2]) ?? 0) + 1);
  return [...seen].sort((a, b) => b[1] - a[1])[0]![0];
});

/**
 * How long the player spent somewhere, as a sentence: at the real club when
 * that stint is known ("It was really Hamburger SV, 32 league games."), else
 * the real club and their longest stint. Only stints that are over, so a
 * count cannot go stale.
 */
export async function stintFact(playerId: string, real: { id: string; name: string } | null): Promise<string | undefined> {
  const [{ byId, clubs }, year] = await Promise.all([loadData(), poolYear()]);
  const over = Object.entries(byId.get(playerId)?.spells ?? {})
    .filter(([c, [apps, , last]]) => clubs[c] && apps !== null && apps > 1 && last !== null && last < year)
    .sort((a, b) => b[1][0]! - a[1][0]!);
  const there = real && over.find(([c]) => c === real.id);
  if (there) return `It was really ${shortClubName(real.name)}, ${there[1][0]} league games.`;
  const most = over[0] ? `${over[0][1][0]} league games for ${shortClubName(clubs[over[0][0]]!.name)}.` : '';
  return [real ? `It was really ${shortClubName(real.name)}.` : '', most].filter(Boolean).join(' ') || undefined;
}
