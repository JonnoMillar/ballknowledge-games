import type { TaskId } from '../../src/lib/run/tasks';

/**
 * The room: its pictures and where everything on them sits. Pure data and arithmetic; Room.tsx draws it.
 * desk: a laptop. square: a laptop or tablet nearer square, its board taller. short: a sideways phone, the desk wall alone.
 * phone, mid, tall: an upright phone or tablet, the board short, as painted, and long.
 *
 * Units: u = 1/1920 of the laptop picture's middle, 1/760 of a phone's width. The placements were measured on the art
 * (design-drafts/room-v2/rooms.py cuts it): to move something, move it here.
 */
export type ArtKey = 'desk' | 'square' | 'short' | 'phone' | 'mid' | 'tall';
type Pt = [x: number, y: number];
type Box = [x: number, y: number, w: number, h: number];

export interface Art {
  /** The laptop pictures; the others are the phone's. */
  wide: boolean;
  /** Where the picture itself lies, in u. */
  pic: Box;
  src: string;
  widths: number[];
  /** The bottom of the beam (the header is painted on it), the bottom of the board's frame, the top of the desk's front (the footer is painted on it). */
  beam: number;
  frame: number;
  front: number;
  /** Left and right limits of what matters. */
  span: [number, number];
  /** The board inside its frame: everything in chalk is placed in it, and the light falls on it (`light`, a mask). */
  board: Box;
  light: string;
  /** The games' drawings: centres in run order, and the box each is drawn in. */
  mags: Pt[];
  s: [w: number, h: number];
  /** The names under them. */
  name: number;
  goal: Box;
  lcd: Box;
  shirt: [x: number, y: number, size: number];
  /** The bobblehead: left, where it stands, width. */
  bob: [x: number, y: number, w: number];
  /** The desk pad's page. */
  pad: Box;
  days: [xs: number[], y: number, size: number];
  binders: Box;
}

const DESK: Art = {
  wide: true, pic: [-311, 0, 2542, 1280], src: '/journey/room/desk', widths: [1600, 2400, 3600, 5000],
  beam: 109, frame: 712, front: 997, span: [44, 1868],
  board: [219, 204, 1107, 475], light: 'light-desk',
  mags: [[344, 546], [550, 300], [694, 546], [842, 300], [960, 546], [1220, 546]], s: [172, 132], name: 31, goal: [1042, 226, 252, 150],
  lcd: [246.4, 336, 129, 57.6], shirt: [1407, 236, 450], bob: [54, 946, 150],
  pad: [657, 752, 203, 187], days: [[1437, 1495.5, 1555, 1613, 1670, 1729, 1789], 765, 25], binders: [1408, 688, 412, 256],
};
/** A picture whose board and wall are `d` units taller: what stands below moves down with them. */
const drop = <T extends number[]>(v: T, d: number): T => v.map((n, i) => (i === 1 ? n + d : n)) as T;
const taller = (a: Art, d: number, p: Pick<Art, 'src' | 'mags' | 's' | 'name' | 'goal'> & Partial<Art>): Art => ({
  ...a, pic: [a.pic[0], a.pic[1], a.pic[2], a.pic[3] + d], frame: a.frame + d, front: a.front + d, board: [a.board[0], a.board[1], a.board[2], a.board[3] + d],
  bob: drop(a.bob, d), pad: drop(a.pad, d), days: [a.days[0], a.days[1] + d, a.days[2]], binders: drop(a.binders, d),
  shirt: a.wide ? a.shirt : drop(a.shirt, d), ...p,
});
const MID: Art = {
  wide: false, pic: [-209.7, 0, 1179.4, 1725], src: '/journey/room/mid', widths: [900, 1400, 1900, 2480],
  beam: 148, frame: 1099, front: 1458, span: [0, 760],
  board: [43, 233, 674, 838], light: 'light-phone',
  mags: [[205, 944], [550, 884], [205, 737], [550, 678], [205, 530], [550, 476]], s: [181, 138], name: 33, goal: [262, 252, 300, 146],
  lcd: [72.8, 359, 96.2, 46.6], shirt: [598, 1176, 166], bob: [16, 1408, 100],
  pad: [144.7, 1250, 150.3, 153], days: [[343.6, 384, 426.3, 466.6, 509, 549.3, 591.6], 1276, 25], binders: [321, 1220, 296, 190],
};

export const ART: Record<ArtKey, Art> = {
  desk: DESK,
  square: taller(DESK, 130, { src: '/journey/room/square', widths: [1600, 2400, 3600], mags: [[350, 660], [560, 330], [704, 660], [846, 330], [950, 660], [1214, 660]], s: [194, 149], name: 33, goal: [1034, 236, 264, 170] }),
  short: { ...DESK, pic: [-311, 0, 2542, 735], src: '/journey/room/short', widths: [1600, 2400, 3200], span: [170, 1868], name: 30 },
  phone: taller(MID, -130, { src: '/journey/room/phone', mags: [[205, 840], [550, 774], [205, 673], [550, 605], [205, 506], [550, 437]], s: [142, 104], name: 32, goal: [262, 246, 262, 118] }),
  mid: MID,
  tall: taller(MID, 130, { src: '/journey/room/tall', mags: [[205, 1066], [550, 1000], [205, 820], [550, 757], [205, 574], [550, 512]], s: [213, 164], name: 34, goal: [254, 256, 322, 164] }),
};

/** Each game's chalk drawing (public/journey/room/chalk-*.webp). */
export const ICON: Record<TaskId, string> = { spoofed: 'rumours', step: 'link', pin: 'shot', mole: 'mole', order: 'order', season: 'season' };

/**
 * The route: one pass from each game to the next, the last a shot into the goal, each bowed a little as a hand draws it.
 * A leg goes from the side of one drawing to the side (or the top) of the next, never through a name.
 */
export interface Leg { line: string; head: string }
export function route(a: Art, n: number): Leg[] {
  const [w, h] = a.s, [gx, gy, gw, gh] = a.goal, gap = a.wide ? 12 : 10, clear = a.wide ? 22 : 28, out: Leg[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = a.mags[i]!, last = i === n - 1, [tx, ty] = last ? [gx + gw * (a.wide ? 0.62 : 0.6), gy + gh * 0.86] : a.mags[i + 1]!;
    const way = tx > x ? 1 : -1;
    let p: [number, number, number, number, number, number];
    if (!a.wide) p = last ? [x - w / 2 - gap, y - h * 0.2, tx + 4, y - h * 0.24, tx, ty] : [x + way * (w / 2 + gap), y - h * 0.12, (x + tx) / 2 - way * 6, y - h * 0.2, tx - way * (w / 2 + clear), ty + h * 0.24];
    else if (last) p = [x + 4, y - h / 2 - gap, x + 30, (y + ty) / 2, tx, ty];
    else if (Math.abs(ty - y) < 40) p = [x + w / 2 + 6, y - h * 0.06, (x + tx) / 2, y - h * 0.24, tx - w / 2 - 16, ty]; // along the ground
    else if (ty < y) p = [x + w * (i ? 0.24 : 0.44), y - h / 2 - gap, x + w * (i ? 0.24 : 0.44) - 34, ty + h * 0.3, tx - w / 2 - clear, ty]; // up, into its side
    else p = [x + w / 2 + gap, y, x + w / 2 + 50, y + h * 0.3, tx - w * 0.06, ty - h / 2 - clear]; // and down onto its top
    const [x1, y1, cx, cy, x2, y2] = p, ang = Math.atan2(y2 - cy, x2 - cx), size = a.wide ? 20 : 24, r = (v: number) => v.toFixed(1);
    const barb = (t: number, k: number) => `${r(x2 - Math.cos(ang + t) * size * k)} ${r(y2 - Math.sin(ang + t) * size * k)}`;
    out.push({ line: `M${r(x1)} ${r(y1)} Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}`, head: `M${barb(0.6, 1)} L${r(x2)} ${r(y2)} L${barb(-0.68, 0.92)}` });
  }
  return out;
}

export interface RoomFit {
  art: ArtKey;
  /** Pixels per u, and where u 0,0 sits in the window. */
  u: number;
  x: number;
  y: number;
  /** How much of the beam and of the desk's front shows: the header and the footer. */
  head: number;
  foot: number;
  /** 'board': the screen is too short for the desk, so the footer comes straight under the board and what stood on the desk moves to the Menu. */
  mode: 'room' | 'board';
}

/** The room between beam and desk front, whole, in what the header and footer leave; they share anything left over. */
function stand(art: ArtKey, W: number, H: number, u: number, head: number, foot: number, mode: RoomFit['mode']): RoomFit {
  const a = ART[art], end = mode === 'room' ? a.front : a.frame + 4, mid = (a.span[0] + a.span[1]) / 2;
  const spare = Math.max(0, H - head - foot - (end - a.beam) * u), top = Math.min(a.beam * u, head + spare * 0.4);
  const y = top - a.beam * u;
  return { art, u, x: W / 2 - mid * u, y, head: top, foot: H - y - end * u, mode };
}

/** Fit the room to a window: board, desk and everything on them whole. Spare wall is what gives. */
export function fitRoom(W: number, H: number): RoomFit {
  if (W / H >= 0.85) {
    const head = H < 700 ? 46 : 52, foot = H < 700 ? 64 : 74;
    const by = (k: ArtKey) => { const a = ART[k]; return { tall: (H - head - foot) / (a.front - a.beam), wide: W / (a.span[1] - a.span[0]) }; };
    if (H >= 540 && W / H <= 2.75) {
      const sq = by('square'), art: ArtKey = sq.tall >= sq.wide * 0.95 ? 'square' : 'desk', d = by(art);
      return stand(art, W, H, Math.min(d.tall, d.wide), head, foot, 'room');
    }
    const HEAD = 40, FOOT = 56, a = ART.short;
    return stand('short', W, H, Math.min((H - HEAD - FOOT) / (a.frame + 4 - a.beam), W / (a.span[1] - a.span[0])), HEAD, FOOT, 'board');
  }
  const small = W < 600, HEAD = small ? 44 : 56, FOOT = small ? 60 : 84, full = W / 760, room = H - HEAD - FOOT;
  const need = (k: ArtKey) => ART[k].front - ART[k].beam;
  const art = (['tall', 'mid'] as const).find((k) => need(k) * full <= room) ?? 'phone', u = Math.min(full, room / need(art));
  if (u >= full * 0.86 || !small) return stand(art, W, H, u, HEAD, FOOT, 'room');
  // Too short: the board alone, the footer over the whole desk.
  const LOW = 66;
  return stand('phone', W, H, Math.min(full, (H - HEAD - LOW) / (ART.phone.frame + 4 - ART.phone.beam)), HEAD, LOW, 'board');
}

/** The seven days on the binders, oldest first: the days just gone, today not among them. */
export function binderDays(date: string): string[] {
  const t = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
  return Array.from({ length: 7 }, (_, i) => 'SMTWTFS'[new Date(t - (7 - i) * 86400000).getUTCDay()]!);
}

/** The countdown as the stopwatch shows it: always six digits. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
}
