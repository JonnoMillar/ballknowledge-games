import type { TaskId } from '../../src/lib/run/tasks';

/**
 * The board: where each game sits on the plate, and the generated pieces it is
 * built from (design-drafts/brand-concepts/journey.md, "Sides" layout). Pieces
 * are art, laid out in the item's own cqw (item width = 100cqw), so the markup
 * is plain strings. Mock content here (Onana's moves, the Roma badge, the Spurs
 * line) is decoration for the hover previews; the real game plays in the panel.
 */
export const A = '/journey/';

/** The world: the plate at 2000 px wide, 16:9. */
export const W = 2000;
export const H = (W * 9) / 16;

/** Board items in run order: plate % [x, y, w], width / height of the item, its tilt at rest. */
export const ITEMS: Record<TaskId, { box: readonly [number, number, number]; aspect: number; tilt: number }> = {
  spoofed: { box: [21, 11.2, 14.5], aspect: 2.6, tilt: -1.6 },
  step: { box: [21.2, 22.4, 14], aspect: 1.75, tilt: 1.2 },
  pin: { box: [22, 37.6, 12], aspect: 1.8, tilt: -0.8 },
  mole: { box: [54.2, 36.4, 12], aspect: 1.5, tilt: 1.4 },
  order: { box: [52.6, 23.3, 13.6], aspect: 1.95, tilt: -1 },
  season: { box: [54.2, 8.6, 12], aspect: 1.55, tilt: 1.1 },
};
/** The box today's assignment (the pinned sheet) is fitted into, top-aligned: plate % [x, y, w, h]. */
export const HERO_BOX = [39.2, 17.5, 10.4, 40] as const;
export const CLIP_A = 755 / 975;
/** The whole room for the board view; the cork for the report. */
export const FRAME = { x0: 0, x1: 100, y0: 0, y1: 100 };
export const CORK = { x0: 20.6, x1: 68.25, y0: 8, y1: 53.5 };
/** The stopwatch body hangs into the cork's right edge (plate art): hover keeps clear of it. */
export const STOPWATCH = [66.5, 24.5, 70.5, 36.5] as const;
/** Thread anchors for items whose pieces do not span the box: item cqw (x, y) of the piece's pin. */
const ANCH: Partial<Record<TaskId, readonly [number, number]>> = { spoofed: [10, 3.8], pin: [68, 3.4], mole: [31, 0.4], order: [49.9, 8.4], season: [37, 1.4] };

/** Item box in world px. */
export function itemRect(id: TaskId): [number, number, number, number] {
  const [x, y, w] = ITEMS[id].box, rw = (w / 100) * W;
  return [(x / 100) * W, (y / 100) * H, rw, rw / ITEMS[id].aspect];
}
/** The clipboard in world px: [left, top, width, height]. */
export function heroRect(): [number, number, number, number] {
  const [bx, by, bw0, bh0] = HERO_BOX, bw = (bw0 / 100) * W, bh = (bh0 / 100) * H, ow = Math.min(bw, bh * CLIP_A);
  return [(bx / 100) * W + (bw - ow) / 2, (by / 100) * H, ow, ow / CLIP_A];
}

/** The run's string: tied at the clip, round the six pins in order, back to it. Seven sagging segments. */
export function threadPaths(order: readonly TaskId[]): { segs: string[]; pins: [number, number][] } {
  const [hl, ht, ow, oh] = heroRect();
  const tie: [number, number] = [hl + ow / 2, ht + oh * 0.035];
  const pin = (id: TaskId): [number, number] => {
    const [x, y, w] = ITEMS[id].box, [ax, ay] = ANCH[id] ?? [50, (1 / w) * 100 * H / W];
    return [((x + (w * ax) / 100) / 100) * W, ((y + ((w * ay) / 100) * W / H) / 100) * H];
  };
  const P = [tie, ...order.map(pin), tie];
  const segs = P.slice(0, -1).map(([ax, ay], k) => {
    const [bx, by] = P[k + 1]!, d = Math.hypot(bx - ax, by - ay);
    return `M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + d * 0.14} ${bx} ${by}`;
  });
  return { segs, pins: P.slice(1, -1) };
}

// ---------- Pieces ----------
const PINH = (w: number) => `<img class="pinh" src="${A}pin-head.webp" alt="" style="width:${w}cqw;margin-left:${-w / 2}cqw;top:${-w * 0.45}cqw">`;
const gprint = (x: number, y: number, w: number, file: string, inner = '', cls = '', st = '') =>
  `<div class="gp ${cls}" style="left:${x}cqw;top:${y}cqw;width:${w}cqw;${st}"><img class="gpi" src="${A}${file}.webp" alt=""><div class="gw" style="left:9.4%;top:10.3%;width:81%;height:65%">${inner}</div>${PINH(w * 0.2)}</div>`;
const gcard = (x: number, y: number, w: number, k: number, st: string) =>
  `<div class="gp gc" style="left:${x}cqw;top:${y}cqw;width:${w}cqw;${st}"><img class="gpi" src="${A}card-${k + 1}.webp" alt="">${PINH(w * 0.2)}</div>`;
const gstring = (ax: number, ay: number, bx: number, by: number) => {
  const len = Math.hypot(bx - ax, by - ay), ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  return `<img class="gstr" src="${A}string.webp" alt="" style="left:${ax}cqw;top:${ay - 0.7}cqw;width:${len}cqw;height:1.4cqw;transform:rotate(${ang}deg)">`;
};
const gsheet = (x: number, y: number, w: number, file: string, inner = '') =>
  `<div class="gp" style="left:${x}cqw;top:${y}cqw;width:${w}cqw"><img class="gpi" src="${A}${file}.webp" alt="">${inner}${PINH(w * 0.09)}</div>`;
const badge = (b: string) => `<img class="gbadge" src="${A}badge-${b}.webp" alt="">`;
/** A club as it is in play (the Spoofed skin): a pinned ruled index card, here with only the crest on it. */
const gindex = (x: number, y: number, w: number, b: string, inner = '', st = '') =>
  `<div class="gp gidx" style="left:${x}cqw;top:${y}cqw;width:${w}cqw;${st}"><img class="gbadge" src="${A}badge-${b}.webp" alt="">${inner}${PINH(w * 0.2)}</div>`;
const MARKER_X = `<img class="ov mx" src="${A}marker-x.svg" alt="">`;

/** The blank pitch sheet (pitch-sheet.webp) in the Pitch Pin pitch's own metres: the box it covers round the field (x 0-68, y 0-52.5, goal at the top). */
export const PITCH_SHEET = { x: -5.5, y: -5.337, w: 79, h: 61.174 } as const;

/** The attacking half drawn to scale on the blank pitch sheet, as the Pitch Pin skin draws it (games/pin/components/Pitch.tsx `Lines`, in metres; the sheet's metre box is PITCH_SHEET). */
function pitchLines(): string {
  const k = 975 / PITCH_SHEET.w;
  return `<g class="pl" transform="translate(${(-PITCH_SHEET.x * k).toFixed(2)} ${(-PITCH_SHEET.y * k).toFixed(2)}) scale(${k.toFixed(4)})">`
    + '<rect x="0" y="0" width="68" height="52.5"/><rect x="30.34" y="-2" width="7.32" height="2"/><rect x="24.84" y="0" width="18.32" height="5.5"/>'
    + '<rect x="13.84" y="0" width="40.32" height="16.5"/><path d="M26.69 16.5 A9.15 9.15 0 0 0 41.31 16.5"/><path d="M24.85 52.5 A9.15 9.15 0 0 1 43.15 52.5"/>'
    + '<path d="M0 1 A1 1 0 0 0 1 0"/><path d="M67 0 A1 1 0 0 0 68 1"/><circle class="dot" cx="34" cy="11" r=".3"/><circle class="dot" cx="34" cy="52.5" r=".3"/></g>';
}

/** Odd Man Out's sheet: the same half turned round (goal at the bottom, the XI attacking up), on the same blank sheet. */
const xiLines = () => `<g transform="translate(0 755) scale(1 -1)">${pitchLines()}</g>`;
/** The turned half as an image, for the Odd Man Out skin to lay over the sheet (journey.css `--jy-half`): the lines carry their own olive. */
export const XI_LINES_URL = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 975 755"><style>.pl{fill:none;stroke:#8d8056;stroke-width:.42}.pl .dot{fill:#8d8056;stroke:none}</style>${xiLines()}</svg>`,
)}")`;

/** Season Line's sheet as it is in play (journey.css "Season Line", laid out at 610 x 393): the landscape graph sheet, the
    chart's own grid (a row per place, a column per game) in the art's blue-grey, Leicester's 2014/15 escape in biro, the ink "?" at its end. */
function seasonLine(): string {
  const pos = [7, 14, 15, 10, 7, 10, 9, 13, 16, 17, 18, 17, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 18, 17, 17, 17, 15, 14, 14];
  const x0 = 56, x1 = 554, y0 = 36, y1 = 333, X = (g: number) => x0 + ((g - 1) / 37) * (x1 - x0), Y = (q: number) => y0 + ((q - 1) / 19) * (y1 - y0);
  const rows = Array.from({ length: 20 }, (_, i) => `M${x0} ${Y(i + 1).toFixed(1)}H${x1}`).join('');
  const cols = Array.from({ length: 38 }, (_, i) => `M${X(i + 1).toFixed(1)} ${y0 - 8}V${y1 + 8}`).join('');
  const pts = pos.map((q, k) => `${X(k + 1).toFixed(1)},${Y(q).toFixed(1)}`).join(' ');
  return `<svg class="sl" viewBox="0 0 610 393"><rect class="band" x="${x0}" y="${y0 - 8}" width="${x1 - x0}" height="${(Y(4.5) - y0 + 8).toFixed(1)}"/>`
    + `<rect class="band" x="${x0}" y="${Y(17.5).toFixed(1)}" width="${x1 - x0}" height="${(y1 + 8 - Y(17.5)).toFixed(1)}"/><path class="grid" d="${rows}${cols}"/>`
    + `<polyline pathLength="1" points="${pts}"/><circle cx="${x1 + 21}" cy="${Y(14)}" r="15"/><text x="${x1 + 21}" y="${Y(14) + 7}">?</text></svg>`;
}
const ORDER_START = [3, 0, 4, 1, 2];
const ORDER_JIG = [[1.4, -3], [-1, 2.5], [1.8, -2], [-1.4, 3.5], [0.6, -1.5]] as const;

/** Each game's pieces as they sit on the board, with their hover preview. */
export const PIECES: Record<TaskId, () => string> = {
  spoofed: () => [0, 1, 2].map((k) => gstring(31.25 + k * 19.4, 5.2, 50.65 + k * 19.4, 5.2)).join('')
    + gprint(1, 3.6, 18, 'print-sil', '', '', 'transform:rotate(-2deg)')
    + ['hsv', 'frankfurt', 'everton', 'villa'].map((b, k) => gindex(23 + k * 19.4, 5, 16.5, b, k === 1 ? MARKER_X : '',
      `transform:rotate(${[1.2, -1, 1.6, -1.4][k]}deg)`)).join(''),
  step: () => gstring(16, 4.2, 50, 3.4) + gstring(50, 3.4, 84, 4.6)
    + gprint(2, 4, 28, 'print-sil', '', '', 'transform:rotate(-2deg)')
    + gprint(36, 3.2, 28, 'print-q', '', 'gq')
    + gindex(70, 4.4, 28, 'roma', '', 'transform:rotate(1.5deg)'),
  pin: () => gsheet(37, 3, 62, 'pitch-sheet', `<svg class="ov" viewBox="0 0 975 755">${pitchLines()}<circle class="rg" cx="438" cy="239" r="123" style="--d:480ms"/><circle class="rg" cx="438" cy="239" r="62" style="--d:420ms"/><circle class="rg hl" cx="438" cy="239" r="25" style="--d:360ms"/><path class="spot" d="M411 249l18 18m0-18l-18 18"/></svg>`
    + `<img class="pdrop" src="${A}pin.webp" alt="">`),
  // The team photo is the cover: in play it lifts off its pin (journey.css), the XI's sheet underneath.
  mole: () => gsheet(0, 0.5, 62, 'pitch-sheet', `<svg class="ov" viewBox="0 0 975 755">${xiLines()}</svg>`
    + `<div class="cover"><img src="${A}teamphoto.webp" alt=""><svg class="ov tp" viewBox="0 0 928 735"><ellipse class="biro" pathLength="1" cx="600" cy="352" rx="58" ry="70" transform="rotate(-6 600 352)"/><path class="biro x" pathLength="1" d="M578 330L622 374M622 330L578 374"/></svg></div>`),
  order: () => [0, 1, 2, 3, 4].map((k) => {
    const at = ORDER_START[k]!, [dy, r] = ORDER_JIG[k]!;
    return gcard(1.5 + at * 19.7, 7.6, 18, k, `--sx:${(k - at) * 19.7}cqw;--jig:translateY(${dy}cqw) rotate(${r}deg)`);
  }).join('') + '<svg class="gtick" viewBox="0 0 40 30"><path pathLength="1" d="M3 16L14 26L37 3"/></svg>',
  season: () => gsheet(4, 1, 66, 'graph-blank', seasonLine()),
};
