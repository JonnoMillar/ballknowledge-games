import { readFile } from 'node:fs/promises';
import { CHECKABLE, factOf, fieldOf, judge, type Ruler, type Views } from '../../../../games/step/lib/rules';
import { loadDay } from '../../../../games/step/server';
import { GRADE_WORD, type Grade } from '../../../../src/lib/chain/grade';
import type { Player } from '../../../../src/lib/chemistry/types';
import type { LinkAnswer, LinkRound } from '../../../../src/lib/run/recap';
import { gradeScore } from '../../../../src/lib/run/score';
import { loadData } from '../../../../src/server/board';
import { clubTeam, faceOf } from './pictures';
import { field, itemsOf, list } from './rounds';

let read: Promise<[Views, Ruler]> | null = null;
const rulers = () => read ??= Promise.all([readFile('data/player-views.json', 'utf8'), readFile('games/step/data/ruler.json', 'utf8')])
  .then(([v, r]) => [JSON.parse(v) as Views, JSON.parse(r) as Ruler]);

/** Best answers shown a link, at most, and the grades that count as best. */
const DEEPEST = 3, BEST: readonly Grade[] = ['elite', 'sharp'];

/**
 * Trace the link. `kept`: per link, { id, grade } ('' when the clock ran
 * out). The best answers are the deepest a fan could check, top grades only
 * (the single deepest where a small field has none). The obvious one is the
 * game's own, unless it was the player's pick. The run plays the first links
 * of the Steps daily: nobody who also fits a link still to come is named.
 */
export async function stepRounds(date: string, kept: unknown): Promise<LinkRound[]> {
  const [day, { players, byId }, [views, ruler]] = await Promise.all([loadDay(date), loadData(), rulers()]);
  if (!day) return [];
  const mine = list(kept), items = itemsOf('step');
  const fields = day.steps.map((s) => {
    const given = byId.get(s.player.id)!, members = players.filter((p) => p.clubIds.includes(s.club.id));
    return { given, members, all: fieldOf(given, members) };
  });
  const later = new Set([...fields.slice(items).flatMap((f) => f.all.map((p) => p.id)), ...day.steps.map((s) => s.player.id)]);
  return Promise.all(day.steps.slice(0, items).map(async (s, i): Promise<LinkRound> => {
    const { given, members, all } = fields[i]!;
    const fact = (p: Player) => factOf(p, given, s.club.id, views, ruler);
    const judged = (p: Player) => judge(p, given, s.club.id, members, views, ruler);
    const answer = async (p: Player, as?: Grade): Promise<LinkAnswer> => {
      const j = judged(p), grade = as ?? j.grade;
      return { id: p.id, face: await faceOf(p, p.name), held: j.held, grade: j.held ? grade : null, mark: j.held ? gradeScore(grade, as && as !== j.grade ? 0.5 : j.depth) : 0 };
    };
    const open = all.filter((p) => !later.has(p.id)).sort((a, b) => fact(a) - fact(b));
    const deep = open.filter((p) => p.fame.value >= CHECKABLE);
    const k = mine?.[i], id = field(k, 'id'), pick = typeof id === 'string' ? byId.get(id) : undefined;
    const g = field(k, 'grade'), was = typeof g === 'string' && Object.hasOwn(GRADE_WORD, g) ? g as Grade : undefined;
    const from = (deep.length ? deep : open).filter((p) => p !== pick), top = from.filter((p) => BEST.includes(judged(p).grade!)).slice(0, DEEPEST);
    const best = top.length ? top : from.slice(0, 1), obvious = judged(given).obvious;
    return {
      kind: 'link', kept: !!pick || id === '', out: id === '', step: i,
      given: await faceOf(given, given.name), club: await clubTeam(s.club.id), playerFirst: s.playerFirst,
      mine: pick ? await answer(pick, was) : null,
      obvious: obvious && obvious !== pick && !best.includes(obvious) && !later.has(obvious.id) ? await answer(obvious) : null,
      best: await Promise.all(best.map((p) => answer(p))),
    };
  }));
}
