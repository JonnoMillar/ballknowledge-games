'use client';
import { useEffect, useRef, useState } from 'react';
import { shortClubName } from '../../components/ClubBadge';
import { crestPath } from '../../src/lib/clubs';
import { hang } from './cloth';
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

/**
 * The shirt itself: a picture of the real one, hung as cloth (cloth.ts) so a pointer brushing past or a breeze from the
 * window moves it. With reduced motion, or no WebGL, the picture stays still.
 */
export function KitShirt({ file, breeze = false, start = 0 }: { file: ShirtFile; breeze?: boolean; start?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = box.current!, canvas = document.createElement('canvas'); // a new one each time: a lost context cannot be used again
    el.append(canvas);
    const cloth = hang(canvas, el.querySelector('img')!, () => el.classList.add('is-live'));
    if (!cloth) { canvas.remove(); return; }
    const off = () => el.classList.remove('is-live');
    canvas.addEventListener('webglcontextlost', off);
    const size = new ResizeObserver(() => cloth.resize());
    size.observe(el);
    const brush = (e: PointerEvent) => { if (e.movementX) cloth.push(Math.max(-.5, Math.min(.5, e.movementX / 70))); };
    el.addEventListener('pointermove', brush);
    let timer = 0;
    const gust = () => { if (!document.hidden && getComputedStyle(el).visibility !== 'hidden') cloth.push(.55 + Math.random() * .4); timer = window.setTimeout(gust, 7000 + Math.random() * 7000); };
    if (breeze) timer = window.setTimeout(gust, 1400);
    if (start) cloth.push(start);
    return () => { clearTimeout(timer); size.disconnect(); el.removeEventListener('pointermove', brush); off(); cloth.end(); canvas.remove(); };
  }, [ready, breeze, start]);
  return (
    <span className="rm-kit" ref={box}>
      <img src={`/journey/room/shirts/${file.img}.webp`} alt="" draggable={false} onLoad={() => setReady(true)} ref={(el) => { if (el?.complete && el.naturalWidth) setReady(true); }} />
    </span>
  );
}

/** The shirt taken down: it lifts from its hook (`from`) into a close-up with the player's card beside it, and goes back the same way. */
export function ShirtStory({ file, from, shut: sealed, onClose }: { file: ShirtFile; from: DOMRect | null; /** His career is still a question today: no card yet. */ shut: boolean; onClose: () => void }) {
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
      <div className="held" ref={held}><KitShirt file={file} start={1.1} /></div>
      <article ref={card} onClick={(e) => e.stopPropagation()}>
        <div className="crest"><img src={crestPath(file.club.id)} alt={shortClubName(file.club.name)} />{file.season}</div>
        <h2>{file.name}</h2>
        {sealed ? <p className="who is-sealed">His file opens after Check the rumours.</p> : <>
        <p className="who">{[file.nation, file.position].filter(Boolean).join(' · ')}</p>
        <p className="big"><b>{file.club.apps}</b> <span>league games</span></p>
        {file.clubs.length > 1 ? (
          <ol>
            {file.clubs.map((c) => (
              <li key={c.id} className={c.id === file.club.id ? 'is-shirt' : ''}><img src={crestPath(c.id)} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /><span>{shortClubName(c.name)}</span><em>{c.apps}</em></li>
            ))}
          </ol>
        ) : null}
        </>}
        <button type="button" onClick={() => shut.current()}>Put it back</button>
      </article>
    </div>
  );
}
