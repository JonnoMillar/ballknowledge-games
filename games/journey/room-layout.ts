import type { TaskId } from '../../src/lib/run/tasks';

/**
 * The room: its pictures and where everything on them sits. Pure data and arithmetic; Room.tsx draws it.
 * desk: a laptop. short: a sideways phone, the desk wall alone. phone: a phone or an upright tablet. tall: a long phone,
 * the phone wall with a longer board.
 *
 * Units: u = 1/1536 of the laptop picture's middle, 1/760 of the phone picture's width. The placements were measured on
 * the art Jonno approved (design-drafts/room/index.html, `R`) and are never re-seeded by eye: to move something, move it here.
 */
export type ArtKey = 'desk' | 'short' | 'phone' | 'tall';
type Pt = [x: number, y: number];
type Box = [x: number, y: number, w: number, h: number];

export interface Art {
  /** The laptop pictures; the others are the phone's. */
  wide: boolean;
  /** Where the picture itself lies, in u: more wall than the middle everything is measured from. To swap a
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

const DESK: Art = {
  wide: true, pic: [-398, 0, 2332, 864], src: '/journey/room/desk', widths: [1600, 2400, 3600, 5200],
  lamp: 2, board: 79, boardEnd: 604, shelf: 836, lip: 836, span: [84, 1564],
  mags: [[566, 500], [856, 507], [1062, 405], [776, 382], [478, 400], [634, 292]], s: 88, n: 112,
  goal: [768, 206], net: [669, 128, 199, 73], lcd: [388.4, 205.6, 105.2, 38.4],
  shirt: [1176, 65, 400], bob: [106, 452, 134], record: [757, 700, 17], archive: [1362, 772, 20],
  days: [[1242, 1282, 1321, 1361, 1401, 1441, 1481], 619, 20],
};
const PHONE: Art = {
  wide: false, pic: [-211.1, -246.3, 1182.2, 1597.4], src: '/journey/room/phone', widths: [900, 1400, 1900, 2600],
  lamp: 0, board: 92, boardEnd: 894, shelf: 1186, lip: 1165, span: [0, 760],
  mags: [[222, 745], [528, 694], [238, 580], [540, 534], [224, 420], [498, 376]], s: 122, n: 146,
  goal: [379, 232], net: [273, 146, 213, 81], lcd: [102, 230.8, 88.4, 33.4],
  shirt: [591, 929, 190], bob: [42, 893, 96], record: [242, 1046, 21], archive: [460, 1131, 26],
  days: [[337, 378, 420, 460, 502, 543, 583], 987, 22],
};
/** How much longer the tall picture's board is. */
const D = 160;
const down = <T extends number[]>(v: T): T => v.map((n, i) => (i === 1 ? n + D : n)) as T;

export const ART: Record<ArtKey, Art> = {
  desk: DESK,
  short: { ...DESK, pic: [-398, 0, 2332, 622], src: '/journey/room/short', widths: [1600, 2400, 3200] },
  phone: PHONE,
  tall: {
    ...PHONE, pic: [-211.1, -246.3, 1182.2, 1757.5], src: '/journey/room/tall',
    boardEnd: 894 + D, shelf: 1186 + D, lip: 1165 + D,
    mags: [[222, 893], [528, 805], [238, 662], [540, 610], [224, 462], [498, 382]],
    shirt: down(PHONE.shirt), bob: down(PHONE.bob), record: down(PHONE.record), archive: down(PHONE.archive), days: [PHONE.days[0], 987 + D, 22],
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
  /** 'board': the screen is too short for the shelf, so the footer covers all of it and what stood on it moves to the Menu. */
  mode: 'room' | 'board';
}

/** Turned over and laid against its own edge, a laptop picture carries its wall on this much further (Room.tsx draws them). */
const MORE_WALL = 340;

/** Fit the room to a window: lamp, board and shelf whole. Spare wall is what gives. */
export function fitRoom(W: number, H: number): RoomFit {
  if (W / H >= 0.85) {
    const a = ART.desk, head = H < 700 ? 48 : 56, foot = H < 700 ? 72 : H < 800 ? 84 : 96;
    // By height: lamp to shelf edge. A narrow window goes by width instead, and the footer takes the height left over.
    const u = Math.min((H - head - foot) / (a.shelf - a.lamp), W / 2 / Math.max(a.span[1] - 768, 768 - a.span[0]));
    const x = W / 2 - 768 * u;
    if (H >= 540 && x + (a.pic[0] - MORE_WALL) * u <= 0) {
      const y = Math.min(H - foot - a.shelf * u, head - a.pic[1] * u); // no gap above the picture
      return { art: 'desk', u, x, y, head, foot: H - y - a.shelf * u, mode: 'room' };
    }
    // A sideways phone: the wall without its shelf, the footer straight under the board.
    const HEAD = 40, FOOT = 56, END = a.boardEnd + 2, v = Math.min((H - HEAD - FOOT) / (END - a.lamp), W / 2 / (a.span[1] - 768));
    return { art: 'short', u: v, x: W / 2 - 768 * v, y: HEAD - a.lamp * v, head: HEAD, foot: H - HEAD - (END - a.lamp) * v, mode: 'board' };
  }

  const full = W / 760, HEAD = W < 600 ? 40 : 48, FOOT = W < 600 ? 62 : 84, room = H - HEAD - FOOT;
  const art: ArtKey = W < 600 && (ART.tall.shelf - ART.tall.lamp) * full <= room ? 'tall' : 'phone', a = ART[art];
  const u = Math.min(full, room / (a.lip - a.lamp));
  if (u >= full * 0.88 || W >= 600) {
    const end = Math.min(a.shelf, a.lamp + room / u), extra = room - (end - a.lamp) * u;
    const head = Math.round(HEAD + Math.min(16, extra * 0.2)), foot = FOOT + Math.min(28, extra * 0.45);
    const y = Math.min(H - foot - end * u, head - a.pic[1] * u);
    return { art, u, x: (W - 760 * u) / 2, y, head, foot: H - y - end * u, mode: 'room' };
  }
  // Too short: the lamp and board alone, the footer over the whole shelf.
  const LOW = 74, END = a.boardEnd + 6, v = Math.min(full, (H - HEAD - LOW) / (END - a.lamp)), y = H - LOW - END * v;
  return { art, u: v, x: (W - 760 * v) / 2, y, head: HEAD, foot: LOW, mode: 'board' };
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
