import { bandWord, boosts, phi, reportValue, runScore, SCALE_MEAN, SCALE_SD, topPercent } from '../../src/lib/run/score';

/**
 * The Report's first screen, drawn on a canvas as one function of time: the
 * navy board, the value in gold, our scale in coins with yours the gold one.
 * Its last frame is the last frame of "The pour" (design-drafts/value-reveal/
 * money, take-a.js and stage.js, same numbers), so whichever money reveal is
 * picked hands over to it with no jump. What plays before that here is a plain
 * stand-in: the figure rolls, the coins drop in. No clock and no React:
 * Reveal.tsx owns those.
 *
 * The coins are our scale (its percentiles), not other players' results: no
 * copy may call them players.
 */

// ---------- What it shows ----------

export interface RevealGame { name: string; mark: number }

/** "Top 18%" in the top half; the band's word below it. */
export const standingOf = (r: number): string => (topPercent(r) <= 50 ? `Top ${topPercent(r)}%` : bandWord(r));

/** Six marks that average `r`: for previewing a reveal nobody played (?reveal=74). */
export function marksFor(r: number): number[] {
  const k = Math.min(1, r / 16, (100 - r) / 14);
  return [14, -9, 6, -16, 11, -6].map((d) => Math.round((r + d * k) * 10) / 10);
}

const DOTS = 100, BIN = 5, AXIS0 = 15, AXIS1 = 105;

/**
 * Our scale as 100 dots in columns 5 wide, you in place of the nearest one.
 * The columns are cut so yours ends at your score: you sit on top of it, all
 * to the left is behind you, all to the right ahead. `col` counts from yours.
 */
export function crowd(r: number): { col: number; row: number; ahead: boolean; you: boolean }[] {
  const at = (p: number) => { let lo = 0, hi = 120; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (phi((m - SCALE_MEAN) / SCALE_SD) < p) lo = m; else hi = m; } return lo; };
  const q = Array.from({ length: DOTS }, (_, i) => at((i + 0.5) / DOTS));
  const me = q.reduce((best, v, i) => (Math.abs(v - r) < Math.abs(q[best]! - r) ? i : best), 0);
  const height = new Map<number, number>();
  const put = (col: number, ahead: boolean, you: boolean) => { const row = height.get(col) ?? 0; height.set(col, row + 1); return { col, row, ahead, you }; };
  const others = q.filter((_, i) => i !== me).map((v) => put(v > r ? Math.max(1, Math.ceil((v - edge(r)) / BIN)) : Math.ceil((v - edge(r)) / BIN), v > r, false));
  return [...others, put(0, false, true)];
}
/** Where your column ends on the scale (kept on the axis for a very low score). */
const edge = (r: number) => Math.max(AXIS0 + BIN, r);

// ---------- Time ----------

/** The figure rolls up a game at a time, locks, and the coins come in; yours last (ms). */
const LOCK = 2300, COINS = 2850, MINE = 4000, FALL = 380;
/** When each game's money is on, and when the figure locks: for sound. */
export const LANDS: readonly number[] = [600, 900, 1180, 1440, 1690, 1930];
export const LOCK_HIT = LOCK;
export const END = MINE + FALL + 700;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t: number, a: number, d: number) => clamp((t - a) / d);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOut = (u: number) => 1 - (1 - u) ** 3, easeIn = (u: number) => u ** 3;
const easeBack = (u: number) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;

// ---------- The board ----------

const CREAM = '#FFFDF5', EDGE = '#1B2230';
type G = CanvasRenderingContext2D;

/** The board as the pour's camera ends on it. wall.webp is that part of the room's plate: 800 x 1470, from (1528, 130). */
function wall(W: number, H: number) {
  const k = Math.max(W / 800, H / 1470), w = W / k, h = H / k, top = 1431 - (H * 0.885) / k;
  return {
    floor: (1431 - top - 40) * k, rail: (1505 - top) * k,
    draw(g: G, plate: HTMLImageElement) {
      g.save(); g.scale(1.03, 1.03); g.translate(-W * 0.015, -H * 0.015);
      g.drawImage(plate, 400 - w / 2, top - 130, w, h, 0, 0, W, H);
      const q = g.createLinearGradient(0, 0, 0, H * 0.27);
      q.addColorStop(0, 'rgba(6,26,66,.92)'); q.addColorStop(0.6, 'rgba(6,26,66,.7)'); q.addColorStop(1, 'rgba(6,26,66,0)');
      g.fillStyle = q; g.fillRect(0, 0, W, H * 0.27); g.restore();
    },
  };
}

/** Where each coin of the scale stands, and how big one is. */
function stand(r: number, W: number, H: number, floor: number) {
  const dots = crowd(r), tall = Math.max(...dots.map((d) => d.row)) + 1;
  const pw = W * 0.88, bw = (pw * BIN) / (AXIS1 - AXIS0), rise = Math.min(bw * 0.93, (H * 0.4) / tall);
  const at = (d: { col: number; row: number }) => ({ x: (W - pw) / 2 + ((edge(r) - BIN + d.col * BIN - AXIS0) / (AXIS1 - AXIS0)) * pw + bw / 2, y: floor - (d.row + 0.5) * rise, row: d.row });
  return { u: bw * 0.485, top: floor - tall * rise, you: at(dots.find((d) => d.you)!), others: dots.filter((d) => !d.you).map(at).sort((a, b) => a.row - b.row || a.x - b.x) };
}

/** A word on the board: cream, edged in ink. */
function word(g: G, s: string, x: number, y: number, px: number, a: number): void {
  if (a <= 0 || px <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `900 ${px}px "Valley Sans", system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = px * 0.18; g.strokeStyle = EDGE; g.strokeText(s, x, y + px * 0.03);
  g.fillStyle = CREAM; g.fillText(s, x, y); g.restore();
}

/** The value: cream while it rolls, in equal cells so nothing jitters; gold once it locks. */
function figure(g: G, x: number, y: number, px: number, value: number, gold: number, pop: number): void {
  const text = `£${value.toFixed(1)}m`;
  g.save(); g.translate(x, y); g.scale(pop, pop); g.font = `900 ${px}px "Valley Sans", system-ui`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const own = (c: string) => g.measureText(c).width, wide = Math.max(...[...'0123456789'].map(own)), cell = (c: string) => (/\d/.test(c) ? lerp(wide, own(c), gold) : own(c));
  const w = [...text].reduce((a, c) => a + cell(c), 0);
  const each = (f: (c: string, x: number) => void) => { let at = -w / 2; for (const c of text) { const k = cell(c); f(c, at + (k - own(c)) / 2); at += k; } };
  g.strokeStyle = EDGE;
  g.lineWidth = px * 0.17; each((c, a) => g.strokeText(c, a, px * 0.035));
  g.lineWidth = px * 0.12; each((c, a) => g.strokeText(c, a, px * 0.08));
  g.fillStyle = CREAM; each((c, a) => g.fillText(c, a, 0));
  if (gold > 0) {
    const q = g.createLinearGradient(0, -px * 0.45, 0, px * 0.45);
    q.addColorStop(0, '#FFE58A'); q.addColorStop(0.5, '#FFC22E'); q.addColorStop(1, '#F09A12');
    g.globalAlpha = gold; g.fillStyle = q; each((c, a) => g.fillText(c, a, 0));
  }
  g.restore();
}

/** A glint: four thin points of light. */
function glint(g: G, x: number, y: number, s: number, a: number): void {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.5);
  q.addColorStop(0, 'rgba(255,250,225,1)'); q.addColorStop(1, 'rgba(255,220,140,0)');
  g.fillStyle = q; g.beginPath(); g.arc(0, 0, s * 0.5, 0, 7); g.fill(); g.fillStyle = '#FFFBE9';
  for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, 0, 0, -s * 0.07); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s * 0.07); g.quadraticCurveTo(0, 0, -s, 0); g.fill(); g.rotate(Math.PI / 2); }
  g.restore();
}

// ---------- The scene ----------

export interface Art { wall: HTMLImageElement; coin: HTMLImageElement; silver: HTMLImageElement }
const one = (name: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `/journey/report/${name}.webp`; });
export const loadArt = async (): Promise<Art> => { const [w, coin, silver] = await Promise.all([one('wall'), one('coin'), one('coin-silver')]); return { wall: w!, coin: coin!, silver: silver! }; };

export interface Scene { render(t: number): void }

/** Builds the screen on `cv`, W x H (build again on a resize). */
export function buildScene(cv: HTMLCanvasElement, W: number, H: number, art: Art, games: readonly RevealGame[]): Scene {
  const g = cv.getContext('2d')!, dpr = Math.min(3, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high';
  const marks = games.map((x) => x.mark), r = runScore(marks), add = boosts(marks), total = Number(reportValue(r).toFixed(1)), base = total - add.reduce((a, b) => a + b, 0);
  const board = wall(W, H), scale = stand(r, W, H, board.floor), { you, u } = scale, said = standingOf(r);
  const coin = (im: HTMLImageElement, x: number, y: number, k: number) => g.drawImage(im, x - k, y - k, k * 2, k * 2);
  const figPx = Math.min(W * 0.17, H * 0.1) * 0.9, px = Math.min(W * 0.098, H * 0.06), sy = Math.max(scale.top - px * 1.25, H * 0.25);

  return {
    render(t) {
      board.draw(g, art.wall);
      for (const c of scale.others) {
        const p = seg(t, COINS + c.row * 44 + Math.abs(c.x - W / 2) * 0.5, FALL);
        if (p > 0) coin(art.silver, c.x, lerp(-u * 2, c.y, easeIn(p)), u);
      }
      const p = seg(t, MINE, FALL), hit = t - MINE - FALL;
      if (p > 0) coin(art.coin, you.x, lerp(-u * 3, you.y, easeIn(p)), u * 1.12 * (hit > 0 ? 1 + 0.5 * Math.exp(-hit / 160) : 1));
      if (hit > 0) glint(g, you.x - u * 0.55, you.y - u * 0.6, u * 1.3, 0.55 * seg(hit, 0, 300));
      if (hit > 60) {
        g.font = `900 ${px}px "Valley Sans", system-ui`;
        const half = g.measureText(said).width / 2 + 14;
        word(g, said, clamp(you.x, half, W - half), sy, px * easeBack(seg(hit, 60, 320)), seg(hit, 60, 160));
        g.save(); g.strokeStyle = CREAM; g.lineWidth = 2; g.globalAlpha = seg(hit, 200, 200); g.beginPath(); g.moveTo(you.x, sy + px * 0.72); g.lineTo(you.x, you.y - u * 1.5); g.stroke(); g.restore();
      }
      word(g, 'On our scale', W / 2, (board.rail + H) / 2, W * 0.036, seg(t, COINS, 300));
      const v = add.reduce((a, b, k) => a + b * easeOut(seg(t, LANDS[k]! - 40, 220)), base), lock = t - LOCK;
      figure(g, W / 2, H * 0.115, figPx, t >= LOCK ? total : v, seg(lock, 0, 120), lock > 0 && t < END ? 1 + 0.2 * Math.exp(-lock / 150) * Math.cos(lock / 75) : 1);
    },
  };
}
