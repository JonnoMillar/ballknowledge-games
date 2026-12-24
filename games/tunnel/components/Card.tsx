'use client';
import { useEffect, useState } from 'react';
import { nameLetters, plateFit } from '../../../src/lib/name-fit';
import type { PortraitImage } from '../../../src/lib/portraits';
import type { Category } from '../lib/rules';
import type { TunnelPlayer } from '../lib/types';

/** Category names, and the two ends of each line. */
export const LABEL: Record<Category, string> = { age: 'Age', height: 'Height', apps: 'Apps', goals: 'Goals', clubs: 'Clubs', rating: 'FIFA', followers: 'Instagram' };
export const ENDS: Record<Category, [string, string]> = {
  age: ['Youngest', 'Oldest'],
  height: ['Shortest', 'Tallest'],
  apps: ['Fewest', 'Most'],
  goals: ['Fewest', 'Most'],
  clubs: ['Fewest', 'Most'],
  rating: ['Lowest', 'Highest'],
  followers: ['Fewest', 'Most'],
};
/** Years old on `on` (YYYY-MM-DD), from the age value: days since 1970 to the birth date, negated. */
export function yearsOld(v: number, on: string): number {
  const born = new Date(-v * 86400000), [y, m, d] = on.split('-').map(Number) as [number, number, number];
  const had = m > born.getUTCMonth() + 1 || (m === born.getUTCMonth() + 1 && d >= born.getUTCDate());
  return y - born.getUTCFullYear() - (had ? 0 : 1);
}
/** How each category reads on a card once its values are in; `on` is the puzzle's day, which an age is counted to. */
export function shown(cat: Category, v: number, on: string): { big: string; unit: string } {
  switch (cat) {
    case 'age': return { big: String(yearsOld(v, on)), unit: 'yrs' };
    case 'height': return { big: String(v), unit: 'cm' };
    case 'apps': return { big: String(v), unit: v === 1 ? 'game' : 'games' };
    case 'goals': return { big: String(v), unit: v === 1 ? 'goal' : 'goals' };
    case 'clubs': return { big: String(v), unit: v === 1 ? 'club' : 'clubs' };
    case 'rating': return { big: String(v), unit: 'OVR' };
    case 'followers': return { big: v.toLocaleString('en-GB', { notation: 'compact', maximumFractionDigits: 2 }), unit: 'followers' };
  }
}

/**
 * One player in the line: a face on their club's ground and the name, or only
 * the name, larger, when there is no photo or its link has died. A row
 * on a phone, a sticker on a desk (tunnel.css). Once the line is locked it
 * carries the value and whether it stood in the right place.
 */
export function Card({ player, idx, cat, on, value, shown: out = true, roll, right, badge, selected, dragging, onPick, onDown, disabled }: {
  player: TunnelPlayer;
  /** The player's place in the day's five: how the line finds this card's element. */
  idx: number;
  cat: Category;
  /** The puzzle's day. */
  on: string;
  value: number | null;
  /** False while the value has come back but this card has not yet shown it. */
  shown?: boolean;
  /** Count the number up as it lands. */
  roll?: boolean;
  right: boolean | null;
  /** Show `right` as a tick or a cross in the corner too, not only the ring (shape, never hue alone). */
  badge?: boolean;
  selected?: boolean;
  dragging?: boolean;
  onPick?: () => void;
  onDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}) {
  const [dead, setDead] = useState(false);
  const face = player.image && player.image.fit !== 'kit' && !dead ? player.image : null;
  const v = value === null ? null : shown(cat, value, on);
  const name = plateFull(player.name), plate = plateFit(name);
  const cls = ['tn-card', 'vt', selected ? 'is-selected' : '', dragging ? 'is-dragging' : '', face ? '' : 'is-named', out && roll && v ? 'is-new' : '', right === true ? 'is-right' : right === false ? 'is-wrong' : ''].filter(Boolean).join(' ');
  return (
    <li className="tn-slot">
      <button type="button" className={cls} data-p={idx} onClick={onPick} onPointerDown={onDown} disabled={disabled} aria-pressed={selected}>
        {face ? <span className="tn-card__photo" style={{ background: player.ground }}><Photo image={face} onDead={() => setDead(true)} /></span> : null}
        {badge && right !== null ? <span className={`tn-card__badge${right ? ' is-right' : ''}`} aria-label={right ? 'Right spot' : 'Wrong spot'}>{right ? '✓' : '✕'}</span> : null}
        <span className={`tn-card__name display ${plate.className}`} style={{ ...plate.style, ['--all' as string]: name.length }}>{name}</span>
        {v ? (
          <span className="tn-card__value" style={out ? undefined : { visibility: 'hidden' }} title={cat === 'followers' ? value!.toLocaleString('en-GB') : undefined}>
            <b className="display">{roll && out && cat !== 'age' ? <Roll to={value!} cat={cat} on={on} /> : v.big}</b> <span>{v.unit}</span>
          </span>
        ) : null}
      </button>
    </li>
  );
}

/** The whole name, or an initial for the first where the rest needs the room: T. Alexander-Arnold. */
const plateFull = (name: string) => (nameLetters(name, 2) > 14 ? name.replace(/^(\S)\S* /, '$1. ') : name);

/** A number that counts up to its value as it lands. */
function Roll({ to, cat, on }: { to: number; cat: Category; on: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 420);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{shown(cat, n, on).big}</>;
}

/** The face. 'box' is one of our cutouts: head and shoulders, bottom-anchored. */
function Photo({ image, onDead }: { image: PortraitImage; onDead: () => void }) {
  return <img src={image.url} alt="" draggable={false} style={{ objectFit: image.fit === 'box' ? 'cover' : image.fit === 'kit' ? undefined : image.fit, objectPosition: image.fit === 'box' ? 'center bottom' : undefined }} onError={onDead} />;
}
