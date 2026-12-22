import { bandWord, bell, boosts, money, phi, reportValue, runScore, SCALE_MEAN, SCALE_SD, topPercent } from '../../src/lib/run/score';

/**
 * The end-of-run reveal ("Crowd", design-drafts/value-reveal/HANDOFF.md), as
 * one function of time. Each game's boost drops onto a column and the figure
 * rolls up; the column locks into one bar; the bar collapses into one dot,
 * you, on our scale's curve drawn in dots. No clock and no React in here:
 * Reveal.tsx owns those. Everything is laid out from the host's own size, so
 * it sits on any card.
 *
 * The dots are our scale (its percentiles), not other players' results: no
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

/** Six beats, quickening; then the lock, the shrink and the scale (ms). */
const BEAT = [650, 1600, 2450, 3210, 3900, 4540];
const LAND = 700, ROLL = 420, LOCK = 6050, SHRINK = 7350, SCALE = 7900;
export const END = 9900;
/** When each boost lands, and when the figure locks: for sound. */
export const LANDS: readonly number[] = BEAT.map((b) => b + LAND);
export const LOCK_HIT = LOCK + 250;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t: number, a: number, d: number) => clamp((t - a) / d);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOut = (u: number) => 1 - (1 - u) ** 3, easeIn = (u: number) => u ** 3;
const easeInOut = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
const easeBack = (u: number) => 1 + 2.9 * (u - 1) ** 3 + 1.9 * (u - 1) ** 2;

// ---------- DOM ----------

type Px = Partial<Record<'left' | 'top' | 'width' | 'height' | 'fontSize', number>>;
function el(cls: string, parent: Element, px: Px = {}, text?: string): HTMLElement {
  const e = document.createElement('div');
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  size(e, px);
  parent.append(e);
  return e;
}
function size(e: HTMLElement, px: Px): void { for (const [k, v] of Object.entries(px)) e.style[k as keyof Px] = `${v}px`; }
function svg(tag: string, attrs: Record<string, string | number>, parent: Element): SVGElement {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent.append(e);
  return e;
}
const put = (e: HTMLElement, text: string) => { if (e.textContent !== text) e.textContent = text; };

/**
 * The figure on drums, in tenths of £1m: a high digit turns only as the one
 * below passes 9. While it rolls every drum is as wide as the widest digit, so
 * nothing jitters; `snug` (0 to 1) draws each in to its own digit's width.
 */
function odometer(parent: Element, final: number, px: number, widths: readonly number[]): { e: HTMLElement; set: (x: number, snug: number) => void } {
  const widest = Math.max(...widths);
  const e = el('rv-odo', parent, { fontSize: px });
  const cell = (cls: string, text = '') => { const s = document.createElement('span'); s.className = cls; s.textContent = text; e.append(s); return s; };
  const drum = (p: number) => {
    const d = cell('dr'), strip = document.createElement('i');
    for (const g of '01234567890') { const s = document.createElement('span'); s.textContent = g; strip.append(s); }
    d.append(strip);
    return { p, d, strip };
  };
  cell('ch', '£');
  const drums: ReturnType<typeof drum>[] = [];
  for (let p = String(Math.floor(final / 10)).length; p >= 1; p--) drums.push(drum(p));
  cell('ch', '.');
  drums.push(drum(0));
  cell('ch', 'm');
  return {
    e,
    set(x, snug) {
      for (const { p, d, strip } of drums) {
        const m = 10 ** p, pos = p === 0 ? x % 10 : (Math.floor(x / m) + Math.max(0, (x % m) - (m - 1))) % 10;
        strip.style.transform = `translateY(${-pos}em)`;
        const open = p >= 2 ? clamp(x - (m - 1)) : 1; // a new leading digit opens as it turns in
        d.style.width = `${open * lerp(widest, widths[Math.round(pos) % 10]!, snug)}em`;
      }
    },
  };
}

export interface Scene { render(t: number): void; deal(line: string): void }

/** Builds the reveal into `host` (its size is read once: build again on a resize). */
export function buildScene(card: HTMLElement, { r, games, title }: { r: number; games: readonly RevealGame[]; title: string }): Scene {
  card.replaceChildren();
  // Every length below is a share of W, the last frame's height with them: on a short card W gives way, so all of it fits.
  const dots = crowd(r), tall = Math.max(...dots.map((d) => d.row)) + 1;
  const H = card.clientHeight, W = Math.min(card.clientWidth, H / (0.69 + ((tall + 1) * 0.86 * BIN) / (AXIS1 - AXIS0))), pad = W * 0.07;
  const host = el('rv-fit', card, { left: (card.clientWidth - W) / 2, top: 0, width: W, height: H });
  const tenths = (m: number) => Math.round(m * 10);
  const add = boosts(games.map((g) => g.mark)).map(tenths);
  const final = tenths(Number(reportValue(runScore(games.map((g) => g.mark))).toFixed(1)));
  const base = final - add.reduce((a, b) => a + b, 0);

  // The scale's dots first: their height decides where everything sits, so the last frame lands in the card's middle.
  const plotW = W - 2 * pad, unit = plotW / (AXIS1 - AXIS0), bw = unit * BIN, ds = bw * 0.76;
  const plotH = (tall + 1) * bw;
  const SMALL = 0.62, figPx = W * 0.17;
  const block = figPx * SMALL + W * 0.3 + plotH + W * 0.08;
  const figY = Math.max(pad + W * 0.1, (H - block) / 2);

  el('rv-eb', host, { left: pad, top: pad, fontSize: W * 0.032 }, title);

  // The figure: drums, the light that crosses them on the lock, the ring.
  const probe = el('rv-odo', host, { fontSize: 100 });
  const widths = [...'0123456789'].map((g) => { probe.textContent = g; return probe.offsetWidth / 100; });
  probe.remove();
  const fig = el('rv-fig', host, { left: W / 2, top: figY });
  const main = odometer(fig, final, figPx, widths), shine = odometer(fig, final, figPx, widths);
  shine.e.classList.add('rv-shine');
  main.set(final, 1);
  const fw = main.e.offsetWidth, fh = main.e.offsetHeight;
  const rw = fw * 1.28, rh = fh * 1.56;
  const ringBox = svg('svg', { class: 'rv-ring', viewBox: '0 0 100 60', preserveAspectRatio: 'none', width: rw, height: rh, style: `left:${-fw * 0.14}px;top:${-fh * 0.28}px` }, fig);
  const ring = svg('path', { d: 'M58 4C30 1 6 9 4 27s20 30 50 29 44-12 42-29C94 9 70 2 44 6', pathLength: 1, 'stroke-width': Math.max(2, figPx * 0.04) / Math.sqrt((rw / 100) * (rh / 60)) }, ringBox);

  const dealY = figY + fh * SMALL + W * 0.045;
  const deal = el('rv-deal', host, { left: pad, top: dealY, width: plotW, fontSize: W * 0.036 });
  const floor = dealY + W * 0.265 + plotH; // the dots stand here

  // The column, as tall as the card allows; each game's line level with its block.
  const top = figY + fh + W * 0.1, foot = H - pad - W * 0.02, full = (foot - top) * 0.94, hv = (x: number) => (x / final) * full;
  const cx = W * 0.6, cw = W * 0.14;
  const baseBlock = el('rv-seg is-base', host, { left: cx, top: foot - hv(base), width: cw, height: hv(base) });
  let sum = base;
  const segs = add.map((b) => { const y1 = foot - hv(sum), h = hv(b); sum += b; return { e: el('rv-seg', host, { left: cx, top: y1 - h, width: cw, height: Math.max(0, h - 2) }), y: y1 - h, h, mid: y1 - h / 2 }; });
  const line = W * 0.066, ys = segs.map((s) => s.mid);
  for (let k = 1; k < ys.length; k++) ys[k] = Math.min(ys[k]!, ys[k - 1]! - line); // lines never touch
  ys[ys.length - 1] = Math.max(ys[ys.length - 1]!, top);
  for (let k = ys.length - 2; k >= 0; k--) ys[k] = Math.max(ys[k]!, ys[k + 1]! + line); // nor reach the figure
  const rows = games.map((g, k) => {
    const e = el('rv-row', host, { left: pad, top: ys[k]! - line / 2, width: cx - W * 0.035 - pad, height: line, fontSize: W * 0.038 });
    el('nm', e, {}, g.name);
    return { e, mark: el('mk', e, { fontSize: W * 0.052 }) };
  });
  const adds = add.map((b, k) => el('rv-add', host, { left: cx + cw + W * 0.025, top: ys[k]! - line / 2, height: line, fontSize: W * 0.038 }, `+${money(b / 10)}`));

  // The scale: the dots, the bell they make, you.
  const X = (v: number) => pad + (v - AXIS0) * unit;
  const box = (d: { col: number; row: number }) => ({ x: X(edge(r) - BIN + d.col * BIN) + (bw - ds) / 2, y: floor - (d.row + 1) * bw + (bw - ds) / 2 });
  const others = dots.filter((d) => !d.you).map((d) => { const b = box(d); return { e: el(`rv-dot ${d.ahead ? 'is-ahead' : ''}`, host, { left: b.x, top: b.y, width: ds, height: ds }), col: d.col }; });
  const me = dots.find((d) => d.you)!, you = box(me);
  const bellBox = svg('svg', { class: 'rv-bell', width: plotW, height: plotH, viewBox: `0 0 ${plotW} ${plotH}`, style: `left:${pad}px;top:${floor - plotH}px` }, host);
  const pts: string[] = [];
  for (let v = AXIS0; v <= AXIS1; v++) pts.push(`${((v - AXIS0) * unit).toFixed(1)},${(plotH - bell(v) * (tall + 0.4) * bw).toFixed(1)}`);
  const bellLine = svg('path', { d: `M${pts.join('L')}`, pathLength: 1 }, bellBox);
  const youDot = el('rv-you', host), youRing = el('rv-halo', host);
  const standing = el('rv-top', host, { fontSize: W * 0.095 }, standingOf(r));
  const sx = you.x + ds / 2, sy = floor - plotH - W * 0.125, sw = standing.offsetWidth;
  size(standing, { left: clamp(sx - sw / 2, pad, W - pad - sw), top: sy });
  const lead0 = sy + standing.offsetHeight + W * 0.012, lead1 = you.y - ds * 0.5;
  const lead = el('rv-lead', host, { left: sx - 0.75, top: lead0, height: Math.max(0, lead1 - lead0) });
  const scale = el('rv-eb rv-scale', host, { left: pad, top: floor + W * 0.035, width: plotW, fontSize: W * 0.03 }, 'On our scale');

  return {
    deal: (text) => put(deal, text),
    render(t) {
      // The figure.
      const x = add.reduce((a, b, k) => a + b * easeOut(seg(t, LANDS[k]!, ROLL)), base);
      const snug = easeInOut(seg(t, LOCK, 320));
      main.set(x, snug); shine.set(x, snug);
      const sweep = seg(t, LOCK, 750), hit = seg(t, LOCK_HIT, 420);
      shine.e.style.opacity = sweep > 0 && sweep < 1 ? '1' : '0';
      const pos = `${100 - sweep * 100}% 0`;
      shine.e.style.setProperty('-webkit-mask-position', pos); shine.e.style.setProperty('mask-position', pos);
      const drawn = easeInOut(seg(t, LOCK + 380, 650));
      ring.style.strokeDashoffset = String(1.02 * (1 - drawn)); ring.style.opacity = drawn > 0 ? '1' : '0';
      fig.style.transform = `translateX(-50%) scale(${(1 + 0.07 * Math.sin(Math.PI * easeOut(hit))) * lerp(1, SMALL, easeInOut(seg(t, SHRINK, 650)))})`;

      // The build.
      const morph = easeInOut(seg(t, SHRINK + 150, 750));
      baseBlock.style.opacity = morph > 0 ? '0' : String(easeOut(seg(t, 150, 400)));
      segs.forEach((s, k) => {
        const at = BEAT[k]!, squash = seg(t, at + LAND, 260);
        s.e.style.opacity = t >= at + 380 && morph === 0 ? '1' : '0';
        s.e.style.transform = `translateY(${-(1 - easeIn(seg(t, at + 380, 320))) * (s.y - top + W * 0.1)}px) scaleY(${1 - 0.16 * Math.sin(Math.PI * squash) * (1 - squash)})`;
        const inn = easeOut(seg(t, at, 300)), out = easeIn(seg(t, SHRINK - 150 + k * 40, 300)), row = rows[k]!;
        row.e.style.opacity = String(inn * (1 - out));
        row.e.style.transform = `translateX(${-(1 - inn) * W * 0.03}px)`;
        put(row.mark, String(Math.round(games[k]!.mark * easeOut(seg(t, at + 120, 420)))));
        adds[k]!.style.opacity = String(easeOut(seg(t, at + LAND + 20, 220)) * (1 - out));
      });

      // The bar, lit from the foot up; then it becomes you.
      size(youDot, { left: lerp(cx, you.x, morph), top: lerp(foot - full, you.y, morph), width: lerp(cw, ds, morph), height: lerp(full, ds, morph) });
      youDot.style.borderRadius = `${(ds / 2) * morph}px`;
      youDot.style.opacity = String(snug); // over the blocks: the joins close
      const lit = seg(t, LOCK + 120, 800) * 136 - 18;
      youDot.style.background = lit > -18 && lit < 118 ? `linear-gradient(0deg, var(--fg) ${lit - 18}%, var(--hi) ${lit}%, var(--fg) ${lit + 18}%)` : '';

      // The scale.
      const c = t - SCALE;
      for (const o of others) {
        const u = easeOut(seg(c, Math.abs(o.col) * 45, 320));
        o.e.style.opacity = String(u); o.e.style.transform = `translateY(${(1 - u) * bw * 1.2}px)`;
      }
      const curve = easeInOut(seg(c, 500, 800));
      bellLine.style.strokeDashoffset = String(1.02 * (1 - curve)); bellLine.style.opacity = curve > 0 ? '' : '0';
      const halo = seg(c, 900, 500), hd = ds * (1 + 0.62 * easeBack(halo));
      size(youRing, { left: sx - hd / 2, top: you.y + ds / 2 - hd / 2, width: hd, height: hd });
      youRing.style.opacity = halo > 0 ? '1' : '0';
      const down = easeInOut(seg(c, 1150, 400)), word = easeOut(seg(c, 1000, 450));
      lead.style.transform = `scaleY(${down})`;
      standing.style.opacity = String(word); standing.style.transform = `translateY(${(1 - word) * W * 0.025}px)`;
      const last = seg(c, 1500, 450);
      scale.style.opacity = String(last * 0.62); deal.style.opacity = String(last * 0.85);
    },
  };
}
