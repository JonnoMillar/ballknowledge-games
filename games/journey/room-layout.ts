import type { TaskId } from '../../src/lib/run/tasks';

/**
 * The room: two pictures (laptop, phone) and where everything on them sits. Pure data and arithmetic; Room.tsx draws it.
 *
 * Units: u = 1/1536 of the laptop picture's middle, 1/760 of the phone picture's width. The placements were measured on
 * the art Jonno approved (design-drafts/room/index.html, `R`) and are never re-seeded by eye: to move something, move it here.
 */
export type ArtKey = 'desk' | 'phone';
type Pt = [x: number, y: number];
type Box = [x: number, y: number, w: number, h: number];

export interface Art {
  /** Where the picture itself lies, in u. The laptop one is wider than the middle everything is measured from. To swap a
      picture, change `src`, `widths` and this box; the placements below stay. */
  pic: Box;
  src: string;
  widths: number[];
  /** Board top, shelf bottom: never cropped. The picture's own lamp starts at `lamp`. */
  lamp: number;
  board: number;
  boardEnd: number;
  shelf: number;
  /** Left and right limits of what matters (laptop: bobblehead to shirt). */
  span: [number, number];
  /** The lowest the footer may start on the shelf's front lip. */
  lip: number;
  /** Magnet centres in run order. */
  mags: Pt[];
  /** Magnet size, and the next game's. */
  s: number;
  n: number;
  /** Where the dotted line ends, and the goal's own box for the value. */
  goal: Pt;
  net: Box;
  lcd: Box;
  shirt: [x: number, y: number, size: number];
  bob: [x: number, y: number, w: number];
  record: [x: number, y: number, size: number];
  archive: [x: number, y: number, size: number];
  days: [xs: number[], y: number, size: number];
}

export const ART: Record<ArtKey, Art> = {
  desk: {
    pic: [-398, 0, 2332, 864], src: '/journey/room/desk', widths: [1600, 2400, 3600, 5200],
    lamp: 2, board: 79, boardEnd: 604, shelf: 836, lip: 836, span: [84, 1564],
    mags: [[566, 500], [856, 507], [1062, 405], [776, 382], [478, 400], [634, 292]], s: 88, n: 112,
    goal: [768, 206], net: [669, 128, 199, 73], lcd: [388.4, 205.6, 105.2, 38.4],
    shirt: [1176, 65, 400], bob: [106, 452, 134], record: [757, 700, 17], archive: [1362, 786, 15],
    days: [[1242, 1282, 1321, 1361, 1401, 1441, 1481], 619, 20],
  },
  phone: {
    pic: [0, 0, 760, 1351], src: '/journey/room/phone', widths: [780, 1170, 1560, 2160],
    lamp: 0, board: 92, boardEnd: 894, shelf: 1186, lip: 1165, span: [0, 760],
    mags: [[222, 745], [528, 694], [238, 580], [540, 534], [224, 420], [498, 376]], s: 122, n: 146,
    goal: [379, 232], net: [273, 146, 213, 81], lcd: [102, 230.8, 88.4, 33.4],
    shirt: [591, 929, 190], bob: [42, 893, 96], record: [242, 1046, 21], archive: [460, 1141, 20],
    days: [[337, 378, 420, 460, 502, 543, 583], 987, 22],
  },
};

/** Icon file for each game (public/journey/room/icon-*.webp). */
export const ICON: Record<TaskId, string> = { spoofed: 'rumours', step: 'link', pin: 'shot', mole: 'mole', order: 'order', season: 'season' };

export interface RoomFit {
  art: ArtKey;
  /** Pixels per u, and where u 0,0 sits in the window. */
  u: number;
  x: number;
  y: number;
  head: number;
  foot: number;
  /** 'board': the screen is too short for the shelf, so the footer covers all of it and its things move to the Menu. */
  mode: 'room' | 'board';
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Fit the room to a window. Spare wall and shelf front are what gives; the board never does. */
export function fitRoom(W: number, H: number): RoomFit {
  if (W / H >= 0.85) {
    const a = ART.desk, head = H < 700 ? 48 : 56, foot = H < 700 ? 72 : H < 800 ? 84 : 96;
    // By height: lamp to shelf edge. A narrow window goes by width instead, and the footer takes the height left over.
    const u = Math.min((H - head - foot) / (a.shelf - a.lamp), W / 2 / Math.max(a.span[1] - 768, 768 - a.span[0]));
    const x = W / 2 - 768 * u;
    let y = H - foot - a.shelf * u;
    if (y + a.pic[1] * u > head) y = head - a.pic[1] * u; // no gap above the picture
    return { art: 'desk', u, x, y, head, foot: H - y - a.shelf * u, mode: 'room' };
  }

  const a = ART.phone, full = W / a.pic[2], MIN_HEAD = 40, MIN_FOOT = 62;
  const roomy = H - MIN_HEAD - MIN_FOOT, whole = (a.lip - a.board) * full <= roomy;
  if (whole || W >= 600) {
    // The whole board and shelf. A tablet held upright is too short for full width, so it goes by height.
    const u = whole ? full : (H - 56 - 90) / (a.shelf - a.board), x = whole ? 0 : (W - a.pic[2] * u) / 2;
    const extra = Math.max(0, H - MIN_HEAD - MIN_FOOT - (a.shelf - a.board) * u);
    const head = Math.round(MIN_HEAD + Math.min(16, extra * 0.2));
    let foot = MIN_FOOT + Math.min(28, extra * 0.45);
    const end = Math.min(a.shelf, a.board + (H - head - foot) / u);
    let y = H - foot - end * u;
    if (y > head) y = head;
    foot = H - y - end * u;
    return { art: 'phone', u, x, y, head, foot, mode: 'room' };
  }
  // Too short: the board alone, as much lamp above it as fits, the footer over the whole shelf.
  const FOOT = 74, END = a.boardEnd + 6, u = Math.min(full, (H - MIN_HEAD - FOOT) / (END - a.board + 8)), x = (W - a.pic[2] * u) / 2;
  const y = clamp(H - FOOT - END * u, MIN_HEAD - (a.board - 8) * u, MIN_HEAD);
  return { art: 'phone', u, x, y, head: MIN_HEAD, foot: H - y - END * u, mode: 'board' };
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
