import { describe, expect, it } from 'vitest';
import { ART, binderDays, clock, fitRoom } from '../room-layout';

const at = (W: number, H: number) => { const f = fitRoom(W, H); return { f, a: ART[f.art], Y: (v: number) => f.y + v * f.u, X: (v: number) => f.x + v * f.u }; };

describe('fitting the room to a window', () => {
  it.each([[1440, 780], [1366, 650], [1920, 950], [1280, 720], [1024, 768], [2560, 1300]])('laptop %i x %i: board, shelf and everything on them whole, the walls out to both sides', (W, H) => {
    const { f, a, X, Y } = at(W, H);
    expect(f.art).toBe('desk');
    expect(Y(a.board)).toBeGreaterThanOrEqual(f.head);
    expect(Y(a.shelf)).toBeLessThanOrEqual(H - f.foot + 0.5);
    expect(X(a.span[0])).toBeGreaterThanOrEqual(-0.5);
    expect(X(a.span[1])).toBeLessThanOrEqual(W + 0.5);
    expect(X(a.pic[0])).toBeLessThanOrEqual(0.5);
    expect(X(a.pic[0] + a.pic[2])).toBeGreaterThanOrEqual(W - 0.5);
    expect(Y(a.pic[1])).toBeLessThanOrEqual(f.head + 0.5);
    expect(a.s * f.u).toBeGreaterThanOrEqual(44);
  });

  it.each([[390, 664], [393, 659], [412, 780], [430, 740], [390, 844]])('phone %i x %i: full width, board and shelf whole', (W, H) => {
    const { f, a, Y } = at(W, H);
    expect(f).toMatchObject({ art: 'phone', mode: 'room', x: 0 });
    expect(f.u).toBeCloseTo(W / 760);
    expect(Y(a.board)).toBeGreaterThanOrEqual(f.head - 0.5);
    expect(Y(a.lip)).toBeLessThanOrEqual(H - f.foot + 0.5);
    expect(f.foot).toBeGreaterThanOrEqual(61);
    expect(Y(0)).toBeLessThanOrEqual(f.head);
  });

  it.each([[375, 550], [360, 560], [320, 460], [390, 600]])('short phone %i x %i: the whole board, and none of the shelf', (W, H) => {
    const { f, a, Y } = at(W, H);
    expect(f).toMatchObject({ art: 'phone', mode: 'board' });
    expect(Y(a.board)).toBeGreaterThanOrEqual(f.head);
    expect(Y(a.boardEnd)).toBeLessThanOrEqual(H - f.foot);
    expect(H - f.foot).toBeLessThan(Y(a.bob[1]) + 10 * f.u); // the footer starts above the tallest thing on the shelf
    expect(a.s * f.u).toBeGreaterThanOrEqual(44);
  });

  it('keeps the shelf on a tablet held upright', () => expect(fitRoom(768, 1024)).toMatchObject({ art: 'phone', mode: 'room' }));
});

describe('the small print in the room', () => {
  it('letters the binders with the seven days gone', () => expect(binderDays('2026-12-23').join('')).toBe('WTFSSMT'));
  it('always shows six digits', () => { expect(clock(5)).toBe('00:00:05'); expect(clock(41272)).toBe('11:27:52'); });
});
