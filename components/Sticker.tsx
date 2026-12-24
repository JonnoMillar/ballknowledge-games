'use client';
import { useState } from 'react';
import type React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Named } from '../src/lib/chain/client';
import type { PortraitImage } from '../src/lib/portraits';
import { plateName } from '../src/lib/short-name';
import { plateFit } from '../src/lib/name-fit';
import { crestPath } from '../src/lib/clubs';

/**
 * The ground behind a sticker's photo: two halves, split on the diagonal.
 *
 * Each half is one of the sticker's two links. A given wears its signature
 * club on both halves from the first render. A pick wears the neutral grey
 * until the chain is sealed, then each half DEVELOPS as its link is judged:
 * the club colour arrives from that link's corner, or red if the link did
 * not hold. That is the reveal changing the card, rather than a stamp
 * changing the page around it.
 */
export interface Ground {
  /** The upper-left half: the first link's side. */
  a: string;
  /** The lower-right half: the second link's side. */
  b: string;
  liveA: boolean;
  liveB: boolean;
}

export const NEUTRAL_GROUND = 'var(--ground-neutral)';

/** A plain ground, on from the start. */
export const solid = (colour: string): Ground => ({ a: colour, b: colour, liveA: true, liveB: true });
export const neutral = (): Ground => ({ a: NEUTRAL_GROUND, b: NEUTRAL_GROUND, liveA: false, liveB: false });

export default function Sticker({
  player, image, ground, index, dragId, fromSlot, landing = false, lifted = false, shake = false, flag,
}: {
  player: Named;
  image: PortraitImage | undefined;
  ground: Ground;
  /** The slot number printed in the corner. */
  index?: number;
  /** A draggable id; omit to make the sticker inert. */
  dragId?: string;
  fromSlot?: string;
  /** Play the stick-down once, the beat after a drop. */
  landing?: boolean;
  /** The copy under the cursor. */
  lifted?: boolean;
  /** A sticker that would not stick: one shake, when a link on it breaks. */
  shake?: boolean;
  /** False where the sticker sits in a button: see StickerFace. */
  flag?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId ?? `inert:${player.id}`,
    data: { playerId: player.id, fromSlot },
    disabled: dragId === undefined,
  });
  const classes = [
    dragId ? 'sticker--draggable' : '',
    isDragging ? 'sticker--dragging' : '',
    landing ? 'sticker--landing' : '',
    lifted ? 'sticker--lifted' : '',
    shake ? 'sticker--shake' : '',
  ].filter(Boolean).join(' ');

  return (
    <StickerFace
      ref={setNodeRef}
      {...(dragId ? listeners : {})}
      {...(dragId ? attributes : {})}
      className={classes}
      player={player}
      image={image}
      ground={ground}
      index={index}
      flag={flag}
    />
  );
}

/**
 * The sticker itself, with no behaviour: the photo on its ground, the
 * plate, the number. The board wraps it in a draggable; the home page and
 * the wall draw it as it is. A player with no good photo is never drawn as a
 * faceless figure: the name takes the photo's place, larger (`sticker--named`).
 */
export function StickerFace({
  player, image, ground, index, className = '', ref, flag = true, ...rest
}: {
  player: Named;
  image: PortraitImage | undefined;
  ground: Ground;
  index?: number;
  className?: string;
  ref?: (node: HTMLElement | null) => void;
  /** The dev-only "Wrong photo" button. Off where the card is itself a button (the review pages): a button may not nest. */
  flag?: boolean;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'className'>) {
  const name = plateName(player.id, player.name).toUpperCase();
  const seam = ground.liveA && ground.liveB && ground.a !== ground.b;
  const shot = image && image.fit !== 'kit' ? image : null;
  const plate = plateFit(name);
  return (
    <div ref={ref} {...rest} className={`sticker ${shot ? 'sticker--shot' : 'sticker--named'} ${className}`} title={player.name}>
      <div className={`sticker__photo sticker__photo--${shot?.fit ?? 'kit'}`}>
        <span className={`sticker__half sticker__half--a ${ground.liveA ? 'is-live' : ''}`} style={{ background: ground.a }} aria-hidden />
        <span className={`sticker__half sticker__half--b ${ground.liveB ? 'is-live' : ''}`} style={{ background: ground.b }} aria-hidden />
        <span className={`sticker__seam ${seam ? 'is-live' : ''}`} aria-hidden />
        {shot ? <img src={shot.url} alt="" draggable={false} /> : <KitCrest club={image?.club} ground={ground} />}
        {flag && process.env.NODE_ENV === 'development' && image?.fit === 'box' ? <FlagPhoto id={player.id} /> : null}
      </div>
      <div className="sticker__plate">
        <span className={`sticker__name ${name.length > 10 ? 'sticker__name--long' : ''} ${plate.className}`} style={plate.style}>{name}</span>
        {index !== undefined ? <span className="sticker__no">{index}</span> : null}
      </div>
    </div>
  );
}

/**
 * Dev only: "Wrong photo", on hover over a card with one of our cutouts. Writes the player to
 * .scratch/photo-all/marks.json (`flagged`) for the next check round (docs/photo-pipeline.md).
 */
function FlagPhoto({ id }: { id: string }) {
  const [sent, setSent] = useState(false);
  return (
    <button
      type="button"
      className="sticker__flag"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        fetch('/api/photo-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ flag: id }) }).then((r) => setSent(r.ok)).catch(() => {});
      }}
    >
      {sent ? 'Flagged' : 'Wrong photo'}
    </button>
  );
}

/**
 * The club's crest on a card with no photo, small in the top-right corner on a
 * white disc, and only on a solid live ground: a pick's ground is neutral until
 * the seal, and a crest there would name a club before the board has judged it.
 */
function KitCrest({ club, ground }: { club?: string; ground: Ground }) {
  return club && ground.liveA && ground.liveB && ground.a === ground.b
    ? <img className="sticker__crest" src={crestPath(club)} alt="" draggable={false} />
    : null;
}

/** The silhouette of an empty slot (never of a player). Head and shoulders, filling the frame from the floor. */
export function Figure({ tone }: { tone: string }) {
  return (
    <svg className="sticker__figure" viewBox="0 0 80 100" aria-hidden preserveAspectRatio="xMidYMax slice">
      <circle cx="40" cy="36" r="17" fill={tone} />
      <path d="M8 100 C8 76 22 64 40 64 C58 64 72 76 72 100 Z" fill={tone} />
    </svg>
  );
}

/**
 * The missing sticker.
 *
 * A grey silhouette with its number: the "need" in got, got, need. It is a
 * button because tapping it is how a player is chosen for the slot.
 */
export function EmptySticker({
  index, focused, over, onFocus, hint = 'Tap to fill',
}: {
  index: number;
  focused: boolean;
  over: boolean;
  onFocus: (i: number) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onFocus(index)}
      aria-label={`Choose a player for slot ${index + 1}`}
      className={`sticker sticker--empty ${focused ? 'is-focused' : ''} ${over ? 'is-over' : ''}`}
    >
      <span className="sticker__photo">
        <Figure tone="var(--silhouette-figure)" />
      </span>
      <span className="sticker__plate">
        <span className="sticker__hint">{hint}</span>
        <span className="sticker__no">{index + 1}</span>
      </span>
    </button>
  );
}
