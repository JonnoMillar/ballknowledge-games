/**
 * Our own copy of every club crest: public/crests/<club>.webp, which is what the site serves (src/lib/clubs.ts crestPath).
 * `npm run crests` makes any that are missing. `-- --check` also asks Wikipedia which crest files are gone (a club that changes
 * its badge gets a new file and the old one is deleted), takes the club's current one where its article shows one, and leaves our
 * copy alone where it does not. Monthly, from .github/workflows/crests.yml.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { ClubRecord } from '../../src/lib/clubs';
import { copyOf, isBoxed } from './copy';

const DIR = 'public/crests', CACHE = 'public/badges', WAIT_MS = 5000;
const clubs = JSON.parse(readFileSync('data/clubs.json', 'utf8')) as Record<string, ClubRecord>;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const chunk = <T>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

async function get(url: string): Promise<Response> {
  for (let n = 0; ; n++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'club-crest-sync/1.0' } });
    if (r.ok) return r;
    if (r.status !== 429 && r.status < 500 || n > 4) throw new Error(`${r.status} ${url}`);
    await sleep(Math.max(Number(r.headers.get('retry-after')) * 1000 || 0, 15_000 * (n + 1)));
  }
}
const api = async <T>(host: string, q: Record<string, string>) =>
  (await get(`https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', ...q })}`)).json() as Promise<T>;

const save = async (id: string, bytes: Buffer) => writeFileSync(`${DIR}/${id}.webp`, await copyOf(bytes));

/** The file's own name, out of its thumbnail address. */
const fileOf = (url: string) => decodeURIComponent(/\/thumb\/.\/..\/([^/]+)\//.exec(url)?.[1] ?? url.split('/').pop()!).replace(/_/g, ' ');

/** Where each file is today, at 250 pixels wide; absent when Wikipedia has no such file. */
async function addresses(files: string[]): Promise<Map<string, string>> {
  type Page = { title: string; imageinfo?: { thumburl?: string; url: string }[] };
  const out = new Map<string, string>();
  for (const [i, some] of chunk(files, 50).entries()) {
    if (i) await sleep(WAIT_MS);
    const { query } = await api<{ query: { pages: Page[]; normalized?: { from: string; to: string }[] } }>('en.wikipedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url', iiurlwidth: '250', titles: some.map((f) => `File:${f}`).join('|') });
    const asked = new Map((query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of query.pages) if (p.imageinfo?.[0]) out.set((asked.get(p.title) ?? p.title).slice(5), p.imageinfo[0].thumburl ?? p.imageinfo[0].url);
  }
  return out;
}

/** The crest each club's own article shows now: its infobox picture, if that is a drawing and not a photo. */
async function current(ids: string[]): Promise<Map<string, string>> {
  const title = new Map<string, string>(), out = new Map<string, string>();
  for (const some of chunk(ids, 50)) {
    const r = await api<{ entities: Record<string, { sitelinks?: { enwiki?: { title: string } } }> }>('www.wikidata.org', { action: 'wbgetentities', ids: some.join('|'), props: 'sitelinks', sitefilter: 'enwiki' });
    for (const [id, e] of Object.entries(r.entities)) if (e.sitelinks?.enwiki) title.set(e.sitelinks.enwiki.title, id);
    await sleep(WAIT_MS);
  }
  for (const some of chunk([...title.keys()], 50)) {
    const r = await api<{ query: { pages: { title: string; revisions?: { slots: { main: { content: string } } }[] }[] } }>('en.wikipedia.org', { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: some.join('|') });
    for (const p of r.query.pages) {
      const box = /\{\{\s*Infobox[^]*?\n\}\}/i.exec(p.revisions?.[0]?.slots.main.content ?? '')?.[0] ?? '';
      const file = /^\s*\|\s*(?:image|logo|crest|badge)\s*=\s*(?:\[\[)?(?:File:|Image:)?\s*([^|\]\n<{}]+\.(?:svg|png|gif|webp))/im.exec(box)?.[1]?.trim().replace(/_/g, ' ');
      if (file && title.has(p.title)) out.set(title.get(p.title)!, file[0]!.toUpperCase() + file.slice(1));
    }
    await sleep(WAIT_MS);
  }
  return out;
}

mkdirSync(DIR, { recursive: true });
const all = Object.entries(clubs).filter(([, c]) => c.crestUrl).map(([id, c]) => ({ id, name: c.name, url: c.crestUrl! }));
const missing = all.filter((c) => !existsSync(`${DIR}/${c.id}.webp`)), lost: typeof all = [];
for (const some of chunk(missing, 16)) {
  await Promise.all(some.map(async (c) => {
    const kept = `${CACHE}/${c.id}.png`;
    try { await save(c.id, existsSync(kept) ? readFileSync(kept) : Buffer.from(await (await get(c.url)).arrayBuffer())); } catch { lost.push(c); }
  }));
}
console.log(`${all.length} crests, ${missing.length - lost.length} new copies, ${lost.length} not to be had${lost.length ? `: ${lost.map((c) => `${c.id} ${c.name}`).join(', ')}` : ''}`);

if (process.argv.includes('--check')) {
  const there = await addresses([...new Set(all.map((c) => fileOf(c.url)))]);
  const gone = all.filter((c) => !there.has(fileOf(c.url)));
  await sleep(WAIT_MS);
  const now = await current(gone.map((c) => c.id));
  await sleep(WAIT_MS);
  const at = await addresses([...new Set(now.values())]);
  let taken = 0;
  for (const c of gone) {
    const url = at.get(now.get(c.id) ?? '');
    if (!url) continue;
    try {
      const bytes = Buffer.from(await (await get(url)).arrayBuffer());
      const kept = `${DIR}/${c.id}.webp`;
      if (existsSync(kept) && await isBoxed(bytes) && !(await isBoxed(readFileSync(kept)))) { console.log(`kept ours (new one is on a box)  ${c.id}  ${c.name}`); continue; }
      await save(c.id, bytes);
      clubs[c.id]!.crestUrl = url; taken++;
      console.log(`new badge  ${c.id}  ${c.name}  ${now.get(c.id)}`);
    } catch (e) { console.log(`failed  ${c.id}  ${c.name}  ${String(e).slice(0, 120)}`); }
    await sleep(700);
  }
  if (taken) writeFileSync('data/clubs.json', clubsText(clubs));
  console.log(`${gone.length} files gone from Wikipedia: ${taken} have a new badge, ${gone.length - taken} keep our copy.`);
}

/** The file as it is laid out on disk. */
function clubsText(c: typeof clubs) { const was = readFileSync('data/clubs.json', 'utf8'); return JSON.stringify(c, null, /^\{\s*\n( +)/.exec(was)?.[1]?.length ?? 0) + (was.endsWith('\n') ? '\n' : ''); }
