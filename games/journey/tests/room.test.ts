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

  it.each([[2560, 950], [3440, 1300], [1712, 540], [1920, 600]])('wide window %i x %i: the wall reaches both sides', (W, H) => {
    const { a, X } = at(W, H);
    expect(X(a.pic[0] - 340)).toBeLessThanOrEqual(0.5);
    expect(X(a.pic[0] + a.pic[2] + 340)).toBeGreaterThanOrEqual(W - 0.5);
  });

  it.each([[844, 390], [932, 430], [667, 375], [800, 360]])('sideways phone %i x %i: lamp, board and shirt whole, none of the shelf', (W, H) => {
    const { f, a, X, Y } = at(W, H);
    expect(f).toMatchObject({ art: 'short', mode: 'board' });
    expect(Y(a.lamp)).toBeGreaterThanOrEqual(f.head - 0.5);
    expect(Y(a.boardEnd)).toBeLessThanOrEqual(H - f.foot);
    expect(H - f.foot).toBeLessThan(Y(608)); // the plant's leaves start there
    expect(Y(a.shirt[1] + a.shirt[2])).toBeLessThan(H - f.foot);
    expect(X(a.shirt[0] + a.shirt[2] * 0.95)).toBeLessThanOrEqual(W);
    expect(X(a.pic[0])).toBeLessThanOrEqual(0.5);
  });

  const upright = (W: number, H: number) => {
    const { f, a, X, Y } = at(W, H);
    expect(Y(a.lamp)).toBeGreaterThanOrEqual(f.head - 0.5); // the light has its lamp
    expect(Y(a.pic[1])).toBeLessThanOrEqual(f.head + 0.5);
    expect(X(a.pic[0])).toBeLessThanOrEqual(0.5);
    expect(X(a.pic[0] + a.pic[2])).toBeGreaterThanOrEqual(W - 0.5);
    expect(a.s * f.u).toBeGreaterThanOrEqual(44);
    return { f, a, Y };
  };
  it.each([[390, 664, 'phone'], [393, 659, 'phone'], [412, 780, 'phone'], [360, 640, 'phone'], [390, 844, 'tall'], [430, 932, 'tall'], [360, 800, 'tall'], [768, 1024, 'phone'], [820, 1180, 'phone'], [845, 1000, 'phone']])(
    'upright %i x %i: lamp, board and shelf whole, the footer close under the shelf', (W, H, art) => {
      const { f, a, Y } = upright(W, H);
      expect(f).toMatchObject({ art, mode: 'room' });
      expect(Y(a.lip)).toBeLessThanOrEqual(H - f.foot + 0.5);
      expect(H - f.foot).toBeLessThanOrEqual(Y(a.shelf) + 0.5);
      expect(f.foot).toBeLessThanOrEqual(112);
    });

  it.each([[375, 550], [360, 560], [390, 600]])('short phone %i x %i: the lamp and board, and none of the shelf', (W, H) => {
    const { f, a, Y } = upright(W, H);
    expect(f).toMatchObject({ art: 'phone', mode: 'board' });
    expect(Y(a.boardEnd)).toBeLessThanOrEqual(H - f.foot);
    expect(H - f.foot).toBeLessThan(Y(a.bob[1]) + 10 * f.u); // the footer starts above the tallest thing on the shelf
  });
});

describe('the small print in the room', () => {
  it('letters the binders with the seven days gone', () => expect(binderDays('2026-12-23').join('')).toBe('WTFSSMT'));
  it('always shows six digits', () => { expect(clock(5)).toBe('00:00:05'); expect(clock(41272)).toBe('11:27:52'); });
});
