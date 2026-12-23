'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { shortClubName } from '../../components/ClubBadge';
import { crestPath } from '../../src/lib/clubs';
import type { ShirtFile } from './server';

/** Today's shirt and its card (server.ts). Null until it arrives, or if there is none. */
export function useShirt(date: string | null): ShirtFile | null {
  const [file, setFile] = useState<ShirtFile | null>(null);
  useEffect(() => {
    if (!date) return;
    let on = true;
    fetch(`/api/journey/shirt?date=${date}`).then((r) => (r.ok ? r.json() : null)).then((f) => { if (on) setFile(f); }, () => {});
    return () => { on = false; };
  }, [date]);
  return file;
}

/** The blank shirt in a club's colours: body and sleeves through their masks, the name and number, the cloth over all. */
export function KitShirt({ file }: { file: ShirtFile }) {
  return (
    <span className="rm-kit" style={{ color: file.kit.text }}>
      <i style={{ background: file.kit.body, '--m': 'url(/journey/room/mask-cloth.webp)' } as CSSProperties} />
      <i style={{ background: file.kit.sleeve, '--m': 'url(/journey/room/mask-sleeves.webp)' } as CSSProperties} />
      <b style={{ fontSize: `${Math.min(8, 48 / file.back.length)}cqw` }}>{file.back}</b>
      <b className={file.no > 9 ? 'no is-two' : 'no'}>{file.no}</b>
      <img src="/journey/room/shirt-blank.webp" alt="" draggable={false} />
    </span>
  );
}

/** The shirt taken down: it lifts from its hook (`from`) into a close-up with the player's card beside it, and goes back the same way. */
export function ShirtStory({ file, from, onClose }: { file: ShirtFile; from: DOMRect | null; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null), held = useRef<HTMLDivElement>(null), card = useRef<HTMLElement>(null);
  const shut = useRef<() => void>(onClose);
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, back = document.activeElement as HTMLElement | null;
    const b = held.current!.getBoundingClientRect();
    const start = from && !calm ? `translate(${from.left - b.left}px, ${from.top - b.top}px) scale(${from.width / b.width})` : calm ? 'none' : 'translateY(24px) scale(.96)';
    const go = (dir: PlaybackDirection) => {
      const o: KeyframeAnimationOptions = { duration: calm ? 160 : dir === 'normal' ? 560 : 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', direction: dir };
      return [
        root.current!.animate([{ backgroundColor: 'rgba(6,22,26,0)' }, { backgroundColor: 'rgba(6,22,26,.82)' }], o),
        held.current!.animate([{ transform: start, opacity: from && !calm ? 1 : 0 }, { transform: 'none', opacity: 1 }], o),
        card.current!.animate([{ opacity: 0, transform: calm ? 'none' : 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { ...o, delay: calm || dir === 'reverse' ? 0 : 200 }),
      ];
    };
    go('normal');
    let going = false;
    shut.current = () => {
      if (going) return;
      going = true;
      void Promise.all(go('reverse').map((x) => x.finished)).catch(() => {}).then(() => { onClose(); back?.focus({ preventScroll: true }); });
    };
    card.current!.querySelector('button')!.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') shut.current(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rm-story" ref={root} role="dialog" aria-modal="true" aria-label={file.name} onClick={() => shut.current()}>
      <div className="held" ref={held}><KitShirt file={file} /></div>
      <article ref={card} onClick={(e) => e.stopPropagation()}>
        <img className="crest" src={crestPath(file.club.id)} alt={shortClubName(file.club.name)} />
        <h2>{file.name}</h2>
        <p className="who">{[file.nation, file.position].filter(Boolean).join(' · ')}</p>
        <p className="big"><b>{file.club.apps}</b> <span>league games</span></p>
        {file.clubs.length > 1 ? (
          <ol>
            {file.clubs.map((c) => (
              <li key={c.id} className={c.id === file.club.id ? 'is-shirt' : ''}><img src={crestPath(c.id)} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /><span>{shortClubName(c.name)}</span><em>{c.apps}</em></li>
            ))}
          </ol>
        ) : null}
        <button type="button" onClick={() => shut.current()}>Put it back</button>
      </article>
    </div>
  );
}
