import { shirtOfDay } from '../../../../games/journey/server';

/** Today's name on the shirt over the chair (games/journey/server.ts). `date` is the player's own YYYY-MM-DD. */
export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get('date') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: 'bad request' }, { status: 400 });
  const file = await shirtOfDay(date);
  if (!file) return Response.json({ error: 'not found' }, { status: 404 });
  return Response.json(file, { headers: { 'cache-control': 'public, max-age=3600' } });
}
