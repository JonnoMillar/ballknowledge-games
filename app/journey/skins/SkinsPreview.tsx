'use client';
import { useEffect, useState } from 'react';
import { StickerFace, solid } from '../../../components/Sticker';
import Trail from '../../../games/itk/components/Trail';
import type { Pick } from '../../../games/itk/lib/progress';
import type { ItkDay, ItkRound } from '../../../games/itk/lib/types';
import { localDate } from '../../../src/lib/daily';

/** The Spoofed skin (journey.css) in its states, on today's real careers, without playing. */
export default function SkinsPreview() {
  const [day, setDay] = useState<ItkDay | null>(null);
  const [take, setTake] = useState(0); // remounts the picking frame: replays the marker cross
  useEffect(() => { fetch(`/api/spoofed/day?date=${localDate()}`).then((r) => r.json()).then(setDay, () => {}); }, []);
  if (!day) return <p style={{ padding: 24 }}>Loading today’s careers…</p>;
  const [a, b] = [day.rounds[0]!, day.rounds[1] ?? day.rounds[0]!];
  return (
    <main className="jy-prev">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id="jy-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.5" /></filter>
      </svg>
      <h1>Spoofed on the board</h1>
      <Frame title="Picking" note="First move picked, real: the cross fades, a biro tick. Third being picked: the marker cross draws."
        action={<button type="button" onClick={() => setTake((t) => t + 1)}>Replay the cross</button>}>
        <Stage key={take} r={a} picks={[{ index: 0, fake: false }]} pending={2} />
      </Frame>
      <Frame title="Found" note="The fake (third card here) peels off; an added move leaves an empty space on the cork.">
        <Stage r={b} picks={[{ index: 2, fake: true }]} fakeIndex={2} locked />
      </Frame>
      <Frame title="Open" note="Hover a card: it lifts and the cross shows faintly.">
        <Stage r={b} picks={[]} />
      </Frame>
    </main>
  );
}

function Frame({ title, note, action, children }: { title: string; note: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="jy-prev__opt">
      <h2>{title}</h2>
      <p>{note} {action}</p>
      <div className="jy-prev__frame">{children}</div>
    </section>
  );
}

function Stage({ r, picks, pending = null, fakeIndex = null, locked = false }: { r: ItkRound; picks: Pick[]; pending?: number | null; fakeIndex?: number | null; locked?: boolean }) {
  return (
    <div className="jy-panel--skin jy-skin-spoofed">
      <div className="itk run-task">
        <section className="itk-stage run-spoofed">
          <div className="itk-stage__who"><StickerFace player={r.player} image={r.image ?? undefined} ground={solid(r.ground)} className="sticker--still" /></div>
          <Trail stops={r.stops} picks={picks} fakeIndex={fakeIndex} real={null} pending={pending} locked={locked} onPick={() => {}} />
        </section>
      </div>
    </div>
  );
}
