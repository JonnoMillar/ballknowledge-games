import type { TaskId } from '../../src/lib/run/tasks';
import { bandWord, bell, boosts, reportValue, runScore, topPercent } from '../../src/lib/run/score';

/**
 * The end-of-run reveal, drawn in chalk on the navy board as one function of
 * time. Our scale is a hill, drawn in one stroke. A chalk mark slides along it,
 * a stretch a game, the value climbing with it and the hill hatched in behind;
 * it stops where the day's score stands, the value is blocked in with gold and
 * chalk flies off it, and the standing is written beside the mark. No clock and
 * no React: Reveal.tsx owns those.
 *
 * The hill is our own scale (its normal curve), not other players' results:
 * no copy may call it players.
 */

// ---------- What it shows ----------

export interface RevealGame { id: TaskId; name: string; mark: number }

/** "Top 18%" in the top half; the band's word below it. */
export const standingOf = (r: number): string => (topPercent(r) <= 50 ? `Top ${topPercent(r)}%` : bandWord(r));

/** Six marks that average `r`: for previewing a reveal nobody played (?reveal=74). */
export function marksFor(r: number): number[] {
  const k = Math.min(1, r / 16, (100 - r) / 14);
  return [14, -9, 6, -16, 11, -6].map((d) => Math.round((r + d * k) * 10) / 10);
}

/** The scale the hill is drawn over, and where on it a score stands (kept on the hill for a very low one). */
export const FROM = 12, TO = 108;
export const placeOf = (r: number): number => Math.max(FROM + 5, r);

/** Where the mark has got to after each game: the hill shared out by mark, so the last lands exactly on your place. */
export function hops(marks: readonly number[]): number[] {
  const sum = marks.reduce((a, b) => a + b, 0), to = placeOf(runScore(marks));
  let so = 0;
  return marks.map((m, k) => { so += m; return k === marks.length - 1 ? to : FROM + (sum ? so / sum : (k + 1) / marks.length) * (to - FROM); });
}

// ---------- Time (ms) ----------

const DRAWN = 760, HOP = 430, REST = 170;
export interface Times { hop: number[]; land: number[]; lock: number; end: number }
/** The hill, a hop a game, the lock, and the last frame. */
export function timesFor(games: number): Times {
  const hop = Array.from({ length: games }, (_, k) => DRAWN + 120 + k * (HOP + REST)), land = hop.map((t) => t + HOP);
  const lock = (land.at(-1) ?? DRAWN) + 420;
  return { hop, land, lock, end: lock + 1300 };
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t: number, a: number, d: number) => clamp((t - a) / d);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOut = (u: number) => 1 - (1 - u) ** 3, easeBoth = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);

// ---------- Chalk ----------

export const CREAM = '#FBF1DD', GOLD = '#FFB92E', SIDE = '#B5520E', GREEN = '#7FD8A0', RED = '#FF6B6B', SKY = '#6FC3FF', VIOLET = '#C79BFF';
type G = CanvasRenderingContext2D;

/** A hand's waver along a line: smooth, the same every time. */
const wave = (s: number, seed: number) => Math.sin(s * 0.021 + seed) * 0.55 + Math.sin(s * 0.057 + seed * 2.3) * 0.3 + Math.sin(s * 0.13 + seed * 5.1) * 0.15;

/** A line drawn by hand through `at(0..1)`: it wavers a little and its weight changes. */
function stroke(g: G, at: (u: number) => [number, number], length: number, w: number, colour: string, seed: number): void {
  const n = Math.max(8, Math.round(length / 5));
  g.strokeStyle = colour; g.lineCap = 'round';
  let [x0, y0] = at(0);
  for (let k = 1; k <= n; k++) {
    const s = (k / n) * length, [x, y] = at(k / n), off = wave(s, seed) * w * 0.32;
    g.lineWidth = w * (1 + 0.16 * wave(s * 1.7, seed + 9));
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x + off * 0.4, y + off); g.stroke();
    x0 = x + off * 0.4; y0 = y + off;
  }
}

/** A sheet to draw on, then take the board's tooth out of: what is left is chalk. */
function sheet(w: number, h: number, dpr: number) {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
  const g = cv.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { cv, g, w, h, dpr };
}
type Sheet = ReturnType<typeof sheet>;
function tooth({ g, w, h, dpr }: Sheet, grain: HTMLImageElement): void {
  g.save(); g.globalCompositeOperation = 'destination-in';
  const p = g.createPattern(grain, 'repeat')!;
  p.setTransform(new DOMMatrix().scale(Math.max(0.5, 1 / dpr))); // the grain stays the size of the screen's own pixels, never blown up
  g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore();
}

// ---------- The scene ----------

export interface Art { grain: HTMLImageElement; icons: Partial<Record<TaskId, HTMLImageElement>> }
export const ICON: Record<TaskId, string> = { spoofed: 'rumours', step: 'link', pin: 'shot', mole: 'mole', order: 'order', season: 'season' };
const one = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function loadArt(ids: readonly TaskId[]): Promise<Art> {
  const [grain, ...icons] = await Promise.all([one('/journey/reveal/grain.webp'), ...ids.map((id) => one(`/journey/room/chalk-${ICON[id]}.webp`))]);
  return { grain: grain!, icons: Object.fromEntries(ids.map((id, k) => [id, icons[k]!])) };
}

export interface Scene { render(t: number): void; /** The line under the value (px from the top): the boosts play there, and the real deal comes to it after. */ slot: number }

/** Builds the scene on `cv`, W x H (build again on a resize). */
export function buildScene(cv: HTMLCanvasElement, W: number, H: number, art: Art, games: readonly RevealGame[]): Scene {
  const g = cv.getContext('2d')!, dpr = Math.min(3, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high';
  const marks = games.map((x) => x.mark), r = runScore(marks), add = boosts(marks), total = Number(reportValue(r).toFixed(1)), start = total - add.reduce((a, b) => a + b, 0);
  const T = timesFor(games.length), stops = hops(marks), said = standingOf(r);

  // The value's size and line, and the line under it for what each game adds.
  const written = `£${total.toFixed(1)}m`;
  g.font = '900 100px "Valley Sans", system-ui';
  const px = Math.min((W * 0.84) / (g.measureText(written).width / 100), H * 0.235, 196), fy = Math.max(px * 0.78, H * 0.15), by = fy + px * 0.92, ih = clamp(H * 0.1, 44, 66), bs = ih * 0.82;
  const x0 = W * 0.03, x1 = W * 0.97, foot = H * 0.9, w = clamp(W / 130, 4, 6.5), dot = w * 2.5, size = clamp(Math.min(H * 0.095, W * 0.15), 40, 78);
  // The hill: as high as it goes with the standing written over its top, clear of that line.
  const rise = Math.min(H * 0.43, W * 0.6, foot - w - dot * 2 - size * 1.1 - by - ih * 0.55);
  const X = (s: number) => lerp(x0, x1, (s - FROM) / (TO - FROM)), Y = (s: number) => foot - w - rise * bell(s);
  const S = (x: number) => FROM + ((x - x0) / (x1 - x0)) * (TO - FROM);

  const line = sheet(W, H, dpr);
  stroke(line.g, (u) => [lerp(x0, x1, u), Y(S(lerp(x0, x1, u)))], (x1 - x0) * 1.35, w, CREAM, 1.2);
  tooth(line, art.grain);
  const ground = sheet(W, H, dpr);
  stroke(ground.g, (u) => [lerp(x0 - w, x1 + w, u), foot], x1 - x0, w * 0.8, CREAM, 4.4);
  // Tufts along the foot, as on the board's own drawings.
  for (const [at, s] of [[0.035, 1], [0.13, 0.8], [0.87, 0.8], [0.955, 1]] as const) for (const [dx, h] of [[-0.55, 0.7], [0, 1], [0.6, 0.75]] as const) {
    const x = lerp(x0, x1, at), l = w * 3.4 * s;
    stroke(ground.g, (u) => [x + dx * l * (0.35 + u * 0.75), foot + w * 1.6 + l * (1 - u * h)], l, w * 0.55, GREEN, at * 40 + dx);
  }
  tooth(ground, art.grain);
  // What is behind you, hatched in: strokes leaning like the drawings' own.
  const hatch = sheet(W, H, dpr), lean = 0.62, gap = w * 1.95;
  hatch.g.save();
  hatch.g.beginPath(); hatch.g.moveTo(x0, foot - w * 1.3);
  for (let x = x0; x <= x1; x += 4) hatch.g.lineTo(x, Math.min(foot - w * 1.3, Y(S(x)) + w * 1.5));
  hatch.g.lineTo(x1, foot - w * 1.3); hatch.g.closePath(); hatch.g.clip();
  for (let x = x0 - rise * lean, n = 0; x < x1; x += gap, n++) {
    const a = Math.max(0, wave(n * 31, 3)) * w * 1.6, tip = Math.max(0, wave(n * 47, 8)) * w * 2;
    stroke(hatch.g, (u) => { const y = lerp(foot - a, foot - rise - w * 2 + tip, u); return [x + (foot - y) * lean, y]; }, rise * 1.2, w * 0.98, GREEN, n * 1.7);
  }
  hatch.g.restore();
  tooth(hatch, art.grain);

  /** The value: cream while it climbs, then blocked in as a sign-writer would, gold with a side to it, from the left. */
  const deep = px * 0.075, letters = (q: G, text: string, gold: number) => {
    q.font = `900 ${px}px "Valley Sans", system-ui`; q.textBaseline = 'middle';
    const own = (c: string) => q.measureText(c).width, wide = Math.max(...[...'0123456789'].map(own)), cell = (c: string) => (/\d/.test(c) ? lerp(wide, own(c), gold) : own(c));
    const full = [...text].reduce((a, c) => a + cell(c), 0);
    return { full, each: (d = 0) => { let at = (W - full) / 2 + d; for (const c of text) { const m = cell(c); q.fillText(c, at + (m - own(c)) / 2, px * 0.8 + d); at += m; } } };
  };
  const fig = sheet(W, px * 1.6, dpr), won = sheet(W, px * 1.6, dpr), last = letters(won.g, written, 1);
  // Laid on twice: once through the board's tooth, once thin over it, so it reads as thick chalk and not as holes.
  const lay = () => { won.g.fillStyle = SIDE; for (let d = deep; d > 0; d -= 0.75) last.each(d); won.g.fillStyle = GOLD; last.each(); };
  lay(); const solid = sheet(W, px * 1.6, dpr); solid.g.drawImage(won.cv, 0, 0, W, px * 1.6);
  tooth(won, art.grain);
  won.g.globalAlpha = 0.72; won.g.globalCompositeOperation = 'destination-over'; won.g.drawImage(solid.cv, 0, 0, W, px * 1.6);
  function figure(value: number, gold: number, pop: number) {
    const put = (s: Sheet) => g.drawImage(s.cv, -W / 2, -fig.h / 2, W, fig.h);
    g.save(); g.translate(W / 2, fy); g.scale(pop, pop);
    const edge = lerp(-last.full / 2 - px * 0.5, last.full / 2 + px * 0.6, gold), wipe = (x: number) => { g.save(); g.beginPath(); g.moveTo(x, -px); g.lineTo(edge + px * 0.35, -px); g.lineTo(edge - px * 0.35, px); g.lineTo(x, px); g.clip(); };
    if (gold < 1) {
      const q = fig.g; q.clearRect(0, 0, fig.w, fig.h);
      const now = letters(q, `£${value.toFixed(1)}m`, gold); q.fillStyle = CREAM; now.each(); tooth(fig, art.grain);
      if (gold > 0) { wipe(W); put(fig); g.restore(); } else put(fig);
    }
    if (gold > 0) { wipe(-W); put(won); g.restore(); }
    g.restore();
  }
  /** Chalk flying off it as it lands: strokes all the way round, long at the corners, each its own colour. They stay. */
  g.font = `900 ${px}px "Valley Sans", system-ui`;
  const half = g.measureText(written).width / 2, COLOURS = [SKY, GOLD, GREEN, RED, VIOLET, CREAM], rays = Array.from({ length: 34 }, (_, n) => {
    // Even steps round the figure's own box, each leaning away from its middle.
    const hx = half + px * 0.17, hy = px * 0.58, round = 4 * (hx + hy), at = ((n + 0.5) / 34) * round;
    const [x, y] = at < 2 * hx ? [at - hx, -hy] : at < 2 * hx + 2 * hy ? [hx, at - 2 * hx - hy] : at < 4 * hx + 2 * hy ? [hx - (at - 2 * hx - 2 * hy), hy] : [-hx, hy - (at - 4 * hx - 2 * hy)];
    const a = Math.atan2(y, x * 0.42), long = px * (n % 2 ? 0.17 : 0.3) * (1 + 0.2 * wave(n * 53, 2));
    return { x: W / 2 + x, y: fy + y, dx: Math.cos(a) * long, dy: Math.sin(a) * long, colour: COLOURS[n % COLOURS.length]!, n };
  }).filter((q) => q.y + q.dy < by - ih * 0.5 && q.y + q.dy > 3 && !(q.y + q.dy < 32 && (q.x + q.dx < 190 || q.x + q.dx > W - 150)) && // the day and the tools stand in the corners
    Math.min(q.x, q.x + q.dx) > 3 && Math.max(q.x, q.x + q.dx) < W - 3);
  const burst = sheet(W, by, dpr);
  for (const q of rays) stroke(burst.g, (k) => [q.x + q.dx * k, q.y + q.dy * k], Math.hypot(q.dx, q.dy), w * 0.95, q.colour, q.n);
  tooth(burst, art.grain);
  /** Drawn outwards: a ring that opens from the figure. */
  function fly(lock: number) {
    if (lock <= 240) return;
    const u = easeOut(seg(lock, 240, 460)), grow = lerp(0.82, 1.35, u);
    g.save(); g.beginPath(); g.ellipse(W / 2, fy, (half + px * 0.16) * 1.18 * grow, px * 0.62 * 1.18 * grow, 0, 0, 7); g.clip(); g.drawImage(burst.cv, 0, 0, W, by); g.restore();
  }

  /** Written by hand, left to right. */
  function hand(s: string, x: number, y: number, size: number, colour: string, u: number, align: 'left' | 'center' = 'center') {
    if (u <= 0) return;
    g.save(); g.font = `400 ${size}px "Biro Hand", cursive`; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const wd = g.measureText(s).width, l = align === 'center' ? x - wd / 2 : x;
    g.beginPath(); g.rect(l - size * 0.2, y - size, (wd + size * 0.4) * u, size * 2); g.clip();
    g.fillStyle = g.strokeStyle = colour; g.lineWidth = size * 0.045; g.fillText(s, l, y); g.strokeText(s, l, y); g.restore();
  }

  /** What each game added, under the value: its drawing and its money, one giving way to the next. */
  function boost(n: number, t: number) {
    const from = T.hop[n]! + 40, to = T.hop[n + 1] ?? T.lock, a = Math.min(seg(t, from, 130), 1 - seg(t, to - 60, 110));
    if (a <= 0) return;
    const im = art.icons[games[n]!.id]!, iw = (im.width / im.height) * ih, s = `+£${add[n]!.toFixed(1)}m`;
    g.save(); g.globalAlpha = a; g.font = `400 ${bs}px "Biro Hand", cursive`;
    const all = iw + ih * 0.3 + g.measureText(s).width, l = W / 2 - all / 2, up = (1 - easeOut(seg(t, from, 220))) * 10;
    g.drawImage(im, l, by - ih / 2 + up, iw, ih);
    hand(s, l + iw + ih * 0.3, by + up, bs, CREAM, 1, 'left');
    g.restore();
  }

  // The standing beside the mark: on the side the hill falls away, or over it out on the low ends.
  const mine = placeOf(r), mx = X(mine), my = Y(mine);
  g.font = `400 ${size}px "Biro Hand", cursive`;
  const wide = g.measureText(said).width, side = mine >= 60 ? 1 : -1, reach = dot * 2 + 12;
  const rim = size * 0.34; // the hand's tails run past its measured width
  const beside = bell(mine) > 0.42 && (side > 0 ? mx + reach + wide < W - rim : mx - reach - wide > rim);
  const sx = beside ? mx + side * (reach + wide / 2) : clamp(mx, wide / 2 + rim, W - wide / 2 - rim), sy = beside ? my - size * 0.42 : Math.min(my - dot * 2, Y(clamp(60, S(sx - wide / 2), S(sx + wide / 2))) - w) - size * 0.62; // over the hill's own line wherever the words run

  /** The mark: a ring of chalk on the line, with a drop to the foot once it has stopped. */
  const knob = sheet(dot * 4, dot * 4, dpr);
  knob.g.fillStyle = '#062349'; knob.g.beginPath(); knob.g.arc(dot * 2, dot * 2, dot, 0, 7); knob.g.fill();
  const round = (rad: number, wd: number, c: string, seed: number) => stroke(knob.g, (u) => { const a = u * 6.6 - 1.2; return [dot * 2 + Math.cos(a) * rad, dot * 2 + Math.sin(a) * rad]; }, rad * 6.6, wd, c, seed);
  round(dot, w * 0.95, CREAM, 2); round(dot * 0.36, w * 1.3, RED, 5);
  function mark(t: number): void {
    const n = T.hop.filter((h) => t >= h).length - 1, prev = n > 0 ? stops[n - 1]! : FROM + 1.5, on = n < 0 ? prev : lerp(prev, stops[n]!, easeBoth(seg(t, T.hop[n]!, HOP + 90)));
    const a = seg(t, DRAWN - 200, 240), lock = t - T.lock, hit = lock > 0 && lock < 700 ? Math.exp(-lock / 130) * Math.cos(lock / 60) * 0.45 : 0;
    if (a <= 0) return;
    const x = X(on), y = Y(on), z = dot * 4 * (easeOut(a) + hit);
    if (lock > 0) { // down to the foot, so the place on the scale reads
      const u = easeOut(seg(lock, 60, 260));
      g.save(); g.globalAlpha = 0.8; g.strokeStyle = CREAM; g.lineWidth = w * 0.6; g.lineCap = 'round'; g.setLineDash([w * 1.1, w * 2.1]);
      g.beginPath(); g.moveTo(x, y + dot * 1.5); g.lineTo(x, lerp(y + dot * 1.5, foot - w * 1.4, u)); g.stroke(); g.restore();
    }
    g.save(); g.globalAlpha = a; g.drawImage(knob.cv, x - z / 2, y - z / 2, z, z); g.restore();
  }

  return {
    slot: by,
    render(t) {
      g.clearRect(0, 0, W, H);
      const drawn = easeBoth(seg(t, 0, DRAWN)), sheetOf = (s: Sheet) => g.drawImage(s.cv, 0, 0, W, H);
      g.save(); g.beginPath(); g.rect(0, 0, x0 - 12 + (W - x0 + 12) * easeBoth(seg(t, 0, DRAWN * 0.7)), H); g.clip(); sheetOf(ground); g.restore();
      const n = T.hop.filter((h) => t >= h).length - 1;
      if (n >= 0) { // hatched up to where the mark last stopped, sweeping on under it
        const last = n > 0 ? stops[n - 1]! : FROM, at = X(lerp(last, stops[n]!, easeBoth(seg(t, T.hop[n]!, HOP + 90))));
        g.save(); g.beginPath(); g.rect(0, 0, at, H); g.clip(); sheetOf(hatch); g.restore();
      }
      g.save(); g.beginPath(); g.rect(0, 0, x0 - 12 + (W - x0 + 12) * drawn, H); g.clip(); sheetOf(line); g.restore();
      mark(t);
      games.forEach((_, i) => boost(i, t));
      const v = add.reduce((a, b, i) => a + b * easeOut(seg(t, T.hop[i]! + 60, HOP + 40)), start), lock = t - T.lock;
      fly(lock);
      figure(lock >= 0 ? total : v, easeBoth(seg(lock, 0, 420)), lock > 0 && t < T.end ? 1 + 0.09 * Math.exp(-lock / 170) * Math.cos(lock / 80) : 1);
      hand(said, sx, sy, size, CREAM, easeBoth(seg(lock, 420, 420)));
      hand('Our scale', W / 2, foot + Math.min(H * 0.052, 34), clamp(size * 0.42, 22, 30), 'rgba(251,241,221,.72)', seg(t, DRAWN, 260));
    },
  };
}
