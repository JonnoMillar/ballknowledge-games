import { describe, expect, it } from 'vitest';
import { ART, binderDays, clock, fitRoom, route, type ArtKey } from '../room-layout';

const at = (W: number, H: number) => { const f = fitRoom(W, H); return { f, a: ART[f.art], Y: (v: number) => f.y + v * f.u, X: (v: number) => f.x + v * f.u }; };

/** True of every window: the picture covers it (flipped copies count at the sides), the beam and the board are whole, the drawings are big enough to tap. */
const holds = (W: number, H: number) => {
  const r = at(W, H), { f, a, X, Y } = r, [bx, , bw] = a.board;
  expect(Y(a.pic[1])).toBeLessThanOrEqual(0.5);
  expect(X(a.pic[0] - a.pic[2])).toBeLessThanOrEqual(0.5);
  expect(X(a.pic[0] + 2 * a.pic[2])).toBeGreaterThanOrEqual(W - 0.5);
  expect(Y(a.beam)).toBeCloseTo(f.head, 1);
  expect(Y(a.frame)).toBeLessThanOrEqual(H - f.foot + 0.5);
  expect(X(bx)).toBeGreaterThanOrEqual(0);
  expect(X(bx + bw)).toBeLessThanOrEqual(W);
  expect(Math.min(...a.s) * f.u).toBeGreaterThanOrEqual(44);
  if (f.mode === 'room') {
    expect(Y(a.front)).toBeCloseTo(H - f.foot, 1);
    expect(Y(a.pic[1] + a.pic[3])).toBeGreaterThanOrEqual(H - 0.5);
  }
  return r;
};

describe('fitting the room to a window', () => {
  it.each([[1440, 810, 'desk'], [1440, 900, 'square'], [1366, 650, 'desk'], [1920, 950, 'desk'], [1280, 720, 'desk'], [1024, 768, 'square'], [2560, 1300, 'desk'], [2560, 950, 'desk'], [1920, 700, 'desk']])(
    'laptop %i x %i: board, desk and everything on them whole', (W, H, art) => {
      const { f, a, X } = holds(W, H);
      expect(f).toMatchObject({ art, mode: 'room' });
      expect(X(a.span[0])).toBeGreaterThanOrEqual(-0.5);
      expect(X(a.span[1])).toBeLessThanOrEqual(W + 0.5);
    });
  it.each([[844, 390], [932, 430], [667, 375], [800, 360]])('sideways phone %i x %i: board and shirt whole, none of the desk', (W, H) => {
    const { f, a, X, Y } = holds(W, H);
    expect(f).toMatchObject({ art: 'short', mode: 'board' });
    expect(Y(a.shirt[1] + a.shirt[2])).toBeLessThanOrEqual(H - f.foot + 0.5);
    expect(X(a.shirt[0] + a.shirt[2] * 0.95)).toBeLessThanOrEqual(W);
  });
  it.each([[390, 844, 'tall'], [430, 932, 'tall'], [360, 740, 'mid'], [360, 800, 'tall'], [375, 667, 'phone'], [390, 664, 'phone'], [768, 1024, 'phone'], [820, 1180, 'phone']])(
    'upright %i x %i: board and desk whole', (W, H, art) => expect(holds(W, H).f).toMatchObject({ art, mode: 'room' }));
  it.each([[375, 550], [360, 560]])('short phone %i x %i: the board, and none of the desk', (W, H) => expect(holds(W, H).f).toMatchObject({ mode: 'board' }));
});

describe('the board', () => {
  const keys = Object.keys(ART) as ArtKey[];
  it.each(keys)('%s: drawings, names and goal all inside the frame, clear of the stopwatch and of each other', (k) => {
    const a = ART[k], [bx, by, bw, bh] = a.board, [w, h] = a.s, [sx, sy, sw] = a.watch;
    const boxes = [...a.mags.map(([x, y]) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2 + a.name * 1.5]), [a.goal[0], a.goal[1], a.goal[0] + a.goal[2], a.goal[1] + a.goal[3]]];
    const watch = [sx - sw * 0.4357, 0, sx + sw * 0.5643, sy + sw * 1.32];
    for (const b of boxes) {
      expect(b[0]).toBeGreaterThanOrEqual(bx); expect(b[1]).toBeGreaterThanOrEqual(by);
      expect(b[2]).toBeLessThanOrEqual(bx + bw); expect(b[3]).toBeLessThanOrEqual(by + bh);
    }
    const all = [...boxes, watch];
    all.forEach((p, i) => all.slice(i + 1).forEach((q) => expect(p[0]! < q[2]! && q[0]! < p[2]! && p[1]! < q[3]! && q[1]! < p[3]!, `${k} ${p} / ${q}`).toBe(false)));
  });
  it.each(keys)('%s: one pass per game', (k) => expect(route(ART[k], 6)).toHaveLength(6));
});

describe('the small print in the room', () => {
  it('letters the binders with the seven days gone', () => expect(binderDays('2026-12-23').join('')).toBe('WTFSSMT'));
  it('always shows six digits', () => { expect(clock(5)).toBe('00:00:05'); expect(clock(41272)).toBe('11:27:52'); });
});
