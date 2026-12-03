'use client';
import { useEffect, useState } from 'react';
import { StickerFace, solid } from '../../../components/Sticker';
import Trail from '../../../games/itk/components/Trail';
import type { ItkDay } from '../../../games/itk/lib/types';
import { localDate } from '../../../src/lib/daily';

/** Each option: a club-card treatment and an arrow treatment, as classes over the Spoofed skin. */
const OPTIONS = [
  { v: 'now', name: 'Now', note: 'Photo prints, string, no arrows.' },
  { v: 'ink', name: 'A · Ink ticket, marker arrows', note: 'Clubs on ink (what you act on), player stays a cream photo print. Arrows drawn on the cork in marker.' },
  { v: 'sticker', name: 'B · Crest sticker and tag, string arrows', note: 'No card: the real crest die-cut and pinned, year and club on a paper tag. The string carries the arrows.' },
  { v: 'index', name: 'C · Index card, marker arrows', note: 'Ruled card, club typed, year in biro. Arrows drawn on the cork in marker.' },
  { v: 'ink string', name: 'D · Ink ticket, string arrows', note: 'A with the string kept, arrows on it.' },
] as const;

export default function SkinsPreview() {
  const [day, setDay] = useState<ItkDay | null>(null);
  useEffect(() => { fetch(`/api/spoofed/day?date=${localDate()}`).then((r) => r.json()).then(setDay, () => {}); }, []);
  if (!day) return <p style={{ padding: 24 }}>Loading today’s careers…</p>;
  return (
    <main className="jy-prev">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id="jy-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.5" /></filter>
      </svg>
      <h1>Spoofed on the board: club cards and arrows</h1>
      <p className="jy-prev__lede">Today’s two careers. Top: first move picked (real, ticked), third being picked (cross). Bottom: first move picked; hover the others.</p>
      {OPTIONS.map((o) => (
        <section key={o.v} className="jy-prev__opt">
          <h2>{o.name}</h2>
          <p>{o.note}</p>
          {day.rounds.slice(0, 2).map((r, k) => (
            <div key={k} className="jy-prev__frame">
              <div className={`jy-panel--skin jy-skin-spoofed ${o.v.split(' ').map((c) => `v-${c}`).join(' ')}`}>
                <div className="itk run-task">
                  <section className="itk-stage run-spoofed">
                    <div className="itk-stage__who"><StickerFace player={r.player} image={r.image ?? undefined} ground={solid(r.ground)} className="sticker--still" /></div>
                    <Trail stops={r.stops} picks={[{ index: 0, fake: false }]} fakeIndex={null} real={null} pending={k === 0 ? 2 : null} locked={false} onPick={() => {}} />
                  </section>
                </div>
              </div>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
