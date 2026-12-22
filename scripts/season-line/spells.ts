import { readFileSync } from 'node:fs';
import type { Spell } from '../../games/season-line/lib/run-boards';
import type { StoredData } from '../../games/season-line/lib/types';

/** Every player's time at each Premier League club, from the site's own player data. Clubs matched by id: an article title can be written two ways. */
export function readSpells(clubs: StoredData['clubs']): Map<string, Spell[]> {
  const read = <T,>(f: string) => JSON.parse(readFileSync(f, 'utf8')) as T;
  type Stint = { loan: boolean; from: number; to?: number | null; title: string; apps?: number | null; goals?: number | null; q?: string };
  const { players } = read<{ players: Record<string, { title: string; stints: Stint[] }> }>('data/careers.json');
  const pool = new Map(read<{ id: string; positions?: string[] }[]>('data/pool.json').map((p) => [p.id, p]));
  const views = read<Record<string, number>>('data/player-views.json');
  const byQ = new Map(Object.entries(clubs).flatMap(([k, c]) => (c.q ? [[c.q, k] as const] : [])));
  const out = new Map<string, Spell[]>();
  for (const [id, p] of Object.entries(players)) {
    const loans = p.stints.filter((s) => s.loan).map((s) => ({ from: s.from, to: s.to ?? null, q: s.q }));
    const began = Math.min(...p.stints.map((s) => s.from));
    for (const s of p.stints) {
      const k = s.q && byQ.get(s.q);
      if (!k) continue;
      (out.get(k) ?? out.set(k, []).get(k)!).push({
        id, name: p.title, from: s.from, to: s.to ?? null, apps: s.apps ?? null, goals: s.goals ?? null,
        positions: pool.get(id)?.positions ?? [], views: views[id] ?? 0, began,
        // A loan to this very club is this spell, not time away from it.
        loans: loans.filter((l) => l.q !== s.q),
      });
    }
  }
  return out;
}
