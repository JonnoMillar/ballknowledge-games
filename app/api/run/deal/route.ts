import transfers from '../../../../data/transfers.json';
import { teamByName } from '../recap/pictures';
import { dealFor, dealLine, type Deal } from '../../../../src/lib/transfers';

/**
 * The real deal beside a report value: `?m=57.2` (£m). Kept on the server so
 * the page does not carry every transfer. `team` only when we hold its crest.
 */
export async function GET(req: Request) {
  const m = Number(new URL(req.url).searchParams.get('m'));
  const hit = Number.isFinite(m) && m > 0 && m < 1000 ? dealFor(m, transfers as Deal[]) : null;
  if (!hit) return Response.json(null);
  if (hit === 'top') return Response.json({ line: dealLine(hit) });
  const team = await teamByName(hit.deal.to);
  return Response.json({ line: dealLine(hit), player: hit.deal.player, more: hit.more, ...(team.club?.view.crest ? { team } : {}), fee: hit.deal.fee, year: Number(hit.deal.date.slice(0, 4)), from: hit.deal.from });
}
