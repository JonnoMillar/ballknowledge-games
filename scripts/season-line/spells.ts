import { readFileSync } from 'node:fs';
import type { Spell } from '../../games/season-line/lib/run-boards';
import type { StoredData } from '../../games/season-line/lib/types';

/** Players still at it this recently: who fame is ranked among. */
const SINCE = 2010;

/** Every player's time at each Premier League club, from the site's own player data. Clubs matched by id: an article title can be written two ways. */
export function readSpells(clubs: StoredData['clubs']): Map<string, Spell[]> {
  const read = <T,>(f: string) => JSON.parse(readFileSync(f, 'utf8')) as T;
  type Stint = { loan: boolean; from: number; to?: number | null; title: string; apps?: number | null; goals?: number | null; q?: string };
  const { players } = read<{ players: Record<string, { title: string; stints: Stint[] }> }>('data/careers.json');
  const pool = new Map(read<{ id: string; positions?: string[]; fame?: { value: number } }[]>('data/pool.json').map((p) => [p.id, p]));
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
        positions: pool.get(id)?.positions ?? [], views: views[id] ?? 0, fame: 0, share: 1, began,
        // A loan to this very club is this spell, not time away from it.
        loans: loans.filter((l) => l.q !== s.q),
      });
    }
  }
  const all = [...out.values()].flat();
  const apps = new Map<string, number>();
  for (const s of all) apps.set(s.id, (apps.get(s.id) ?? 0) + (s.apps ?? 0));
  const links = (id: string) => pool.get(id)?.fame?.value ?? 0;
  const peers = [...new Map(all.filter((s) => (s.to ?? Infinity) > SINCE && (s.apps ?? 0) >= 30).map((s) => [s.id, s])).values()];
  const ranker = (xs: number[]) => {
    const at = new Map<number, number>();
    [...xs].sort((a, b) => a - b).forEach((x, i, a) => { if (!at.has(x)) at.set(x, i / a.length); });
    const steps = [...at.entries()];
    return (x: number) => at.get(x) ?? steps.filter(([v]) => v < x).at(-1)?.[1] ?? 0;
  };
  const [byViews, byLinks] = [ranker(peers.map((s) => s.views)), ranker(peers.map((s) => links(s.id)))];
  for (const s of all) {
    s.fame = Math.max(byViews(s.views), byLinks(links(s.id)));
    s.share = (s.apps ?? 0) / Math.max(1, apps.get(s.id)!);
  }
  return out;
}
