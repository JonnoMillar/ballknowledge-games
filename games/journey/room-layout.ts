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
  /** The stopwatch: the screw it hangs from, and how wide it is. */
  watch: [x: number, y: number, w: number];
  shirt: [x: number, y: number, size: number];
  /** The bobblehead: left, where it stands, width. */
  bob: [x: number, y: number, w: number];
  /** Your record: the desk pad's page on a phone, the ID card on its hook on a laptop. */
  pad?: Box;
  card?: Box;
  /** A laptop's shelf: the radio with its dial and knobs, the top of the tea, the tactics board's pitch. */
  shelf?: { radio: Box; dial: Box; knobs: [Pt, Pt]; tea: Pt; pitch: Box };
  days: [xs: number[], y: number, size: number];
  binders: Box;
  /** The painted arrow beside them: its middle, and its width. */
  more: [x: number, y: number, w: number];
}

const DESK: Art = {
  wide: true, pic: [-302, 0, 2524, 1280], src: '/journey/room/desk', widths: [1600, 2400, 3600, 5000],
  beam: 109, frame: 712, front: 997, span: [34, 1886],
  board: [427, 204, 1068, 475], light: 'light-desk',
  mags: [[556, 546], [746, 300], [885, 546], [1028, 300], [1140, 546], [1382, 546]], s: [168, 129], name: 31, goal: [1190, 240, 274, 160],
  watch: [482, 193, 112], shirt: [1480, 214, 440], bob: [250, 952, 142],
  card: [48, 126, 195, 524], shelf: { radio: [426, 740, 292, 226], dial: [580, 843, 117, 31], knobs: [[610, 906], [670.5, 906]], tea: [798, 866], pitch: [934, 778, 249, 160] },
  days: [[1502.5, 1552, 1601.5, 1651, 1699, 1748, 1797.5], 798, 25], binders: [1468, 726, 356, 236], more: [1850, 884, 36],
};
/** A picture whose board and wall are `d` units taller: what stands below moves down with them. */
const drop = <T extends number[]>(v: T, d: number): T => v.map((n, i) => (i === 1 ? n + d : n)) as T;
const taller = (a: Art, d: number, p: Pick<Art, 'src' | 'mags' | 's' | 'name' | 'goal'> & Partial<Art>): Art => ({
  ...a, pic: [a.pic[0], a.pic[1], a.pic[2], a.pic[3] + d], frame: a.frame + d, front: a.front + d, board: [a.board[0], a.board[1], a.board[2], a.board[3] + d],
  bob: drop(a.bob, d), ...(a.pad ? { pad: drop(a.pad, d) } : {}), days: [a.days[0], a.days[1] + d, a.days[2]], binders: drop(a.binders, d), more: drop(a.more, d),
  shirt: a.wide ? a.shirt : drop(a.shirt, d),
  ...(a.shelf ? { shelf: { radio: drop(a.shelf.radio, d), dial: drop(a.shelf.dial, d), knobs: a.shelf.knobs.map((k) => drop(k, d)) as [Pt, Pt], tea: drop(a.shelf.tea, d), pitch: drop(a.shelf.pitch, d) } } : {}), ...p,
});
const MID: Art = {
  wide: false, pic: [-209.7, 0, 1179.4, 1725], src: '/journey/room/mid', widths: [900, 1400, 1900, 2480],
  beam: 148, frame: 1099, front: 1458, span: [0, 760],
  board: [43, 233, 674, 838], light: 'light-phone',
  mags: [[205, 944], [550, 884], [205, 737], [550, 678], [205, 530], [550, 476]], s: [181, 138], name: 33, goal: [262, 262, 306, 138],
  watch: [98, 222, 112], shirt: [598, 1176, 166], bob: [16, 1408, 100],
  pad: [144.7, 1250, 150.3, 153], days: [[343.6, 384, 426.3, 466.6, 509, 549.3, 591.6], 1276, 25], binders: [321, 1220, 296, 190], more: [664, 1382, 58],
};

export const ART: Record<ArtKey, Art> = {
  desk: DESK,
  square: taller(DESK, 130, { src: '/journey/room/square', widths: [1600, 2400, 3600], mags: [[564, 660], [756, 330], [895, 660], [1032, 330], [1130, 660], [1376, 660]], s: [188, 144], name: 33, goal: [1186, 246, 280, 180] }),
  short: { ...DESK, pic: [-302, 0, 2524, 735], src: '/journey/room/short', widths: [1600, 2400, 3200], span: [396, 1884], shirt: [1482, 226, 408], name: 30, card: undefined, shelf: undefined },
  phone: taller(MID, -130, { src: '/journey/room/phone', mags: [[205, 840], [550, 774], [205, 673], [550, 605], [205, 506], [550, 437]], s: [142, 104], name: 32, goal: [256, 258, 280, 118] }),
  mid: MID,
  tall: taller(MID, 130, { src: '/journey/room/tall', mags: [[205, 1066], [550, 1000], [205, 820], [550, 757], [205, 574], [550, 512]], s: [213, 164], name: 34, goal: [250, 268, 330, 154] }),
};

/** The laptop's binders, left to right, traced on binders.webp (u from its corner): each stands in front of the one before it. */
export const BINDERS: readonly Pt[][] = ([
  [[2944, 1880], [2943, 1465], [2948, 1460], [2958, 1460], [2966, 1467], [3016, 1467], [3020, 1460], [3030, 1457], [3038, 1461], [3050, 1486], [3051, 1914], [3048, 1918], [2962, 1918], [2957, 1914]],
  [[3057, 1500], [3055, 1489], [3042, 1465], [3046, 1460], [3054, 1460], [3062, 1468], [3103, 1468], [3107, 1460], [3112, 1457], [3120, 1461], [3148, 1486], [3149, 1914], [3145, 1918], [3061, 1918], [3057, 1914]],
  [[3156, 1500], [3154, 1489], [3133, 1465], [3137, 1460], [3145, 1460], [3153, 1468], [3203, 1468], [3207, 1460], [3215, 1457], [3223, 1461], [3248, 1486], [3249, 1914], [3245, 1918], [3160, 1918], [3156, 1914]],
  [[3255, 1500], [3253, 1489], [3234, 1465], [3238, 1460], [3246, 1460], [3254, 1468], [3299, 1468], [3303, 1460], [3312, 1457], [3320, 1461], [3347, 1486], [3348, 1914], [3344, 1918], [3259, 1918], [3255, 1914]],
  [[3354, 1500], [3352, 1489], [3330, 1465], [3334, 1460], [3342, 1460], [3350, 1468], [3392, 1468], [3396, 1460], [3405, 1457], [3413, 1461], [3441, 1486], [3442, 1914], [3438, 1918], [3358, 1918], [3354, 1914]],
  [[3449, 1500], [3447, 1489], [3423, 1465], [3427, 1460], [3435, 1460], [3443, 1468], [3478, 1468], [3482, 1460], [3500, 1457], [3508, 1461], [3540, 1486], [3541, 1914], [3537, 1918], [3453, 1918], [3449, 1914]],
  [[3549, 1500], [3547, 1489], [3514, 1465], [3518, 1460], [3526, 1460], [3534, 1468], [3579, 1468], [3583, 1460], [3594, 1457], [3602, 1461], [3640, 1486], [3641, 1914], [3637, 1918], [3553, 1918], [3549, 1914]],
] as Pt[][]).map((p) => p.map(([x, y]): Pt => [(x - 2936) / 2, (y - 1452) / 2]));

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
