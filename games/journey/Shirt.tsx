'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { crestPath } from '../../src/lib/clubs';
import { A } from './board';
import type { ShirtFile } from './server';

/**
 * The shirt over the chair: today's name printed across its back (games/journey/server.ts). Pick it up and it lifts
 * off the chair into a close-up, his file card beside it. Draft (2026-12-07).
 */
/** The shirt as cut from the plate (shirt.webp, 317 x 387 px), plate %. */
const BOX = { left: 5.692, top: 55.7895, width: 11.7932, height: 25.4605 };

/** The name across the shoulders, on a slight curve, in kit lettering; sized to the name's length. */
function Back({ name }: { name: string }) {
  const size = Math.min(38, 300 / Math.max(5, name.length));
  const id = `jy-arc-${useId().replace(/:/g, '')}`;
  return (
    <svg className="back" viewBox="0 0 317 387" aria-hidden>
      <path id={id} d="M62 112 Q160 98 258 112" fill="none" />
      <text style={{ fontSize: size }}><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{name}</textPath></text>
    </svg>
  );
}

export function Shirt({ date }: { date: string | null }) {
  const [file, setFile] = useState<ShirtFile | null>(null);
  const [open, setOpen] = useState(false);
  const here = useRef<HTMLButtonElement>(null), held = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!date) return;
    fetch(`/api/journey/shirt?date=${date}`).then((r) => (r.ok ? r.json() : null)).then(setFile, () => {});
  }, [date]);

  // Lifts from where it hangs: the held shirt starts on the chair's rect and grows to its place (no teleport).
  useEffect(() => {
    if (!open || !here.current || !held.current) return;
    const a = here.current.getBoundingClientRect(), b = held.current.getBoundingClientRect();
    const k = a.width / b.width;
    held.current.animate([
      { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${k}) rotate(0deg)`, transformOrigin: '0 0' },
      { transform: 'translate(0, 0) scale(1) rotate(-3deg)', transformOrigin: '0 0' },
    ], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  if (!file) return null;
  return (
    <>
      <button ref={here} type="button" className={`jy-shirt ${open ? 'is-up' : ''}`} style={{ left: `${BOX.left}%`, top: `${BOX.top}%`, width: `${BOX.width}%`, height: `${BOX.height}%` }}
        onClick={() => setOpen(true)} aria-label={`The shirt on the chair: ${file.name}`}>
        <Back name={file.back} />
      </button>
      {open && typeof document !== 'undefined' ? createPortal(
        <div className="jy-shirt-up" role="dialog" aria-label={file.name} onClick={() => setOpen(false)}>
          <div className="held" ref={held}>
            <img src={`${A}shirt.webp`} alt="" draggable={false} />
            <Back name={file.back} />
          </div>
          <article className="file" onClick={(e) => e.stopPropagation()}>
            <img className="crest" src={crestPath('Q7156')} alt="" />
            <h2 className="H">{file.name}</h2>
            <p className="who">{[file.nation, file.position].filter(Boolean).join(' · ')}</p>
            <p className="barca"><b>{file.barca.apps}</b> {file.barca.apps === 1 ? 'game' : 'games'} for Barcelona<span>last in {file.barca.last}</span></p>
            <ol className="clubs">
              {file.clubs.map((c) => (
                <li key={c.id} className={c.id === 'Q7156' ? 'is-barca' : ''}>
                  <img src={crestPath(c.id)} alt="" loading="lazy" />
                  <span>{c.name}</span>
                  <em>{c.apps ?? '–'}</em>
                </li>
              ))}
            </ol>
            <button type="button" className="put" onClick={() => setOpen(false)}>Put it back</button>
          </article>
        </div>, document.querySelector('.jy') ?? document.body,
      ) : null}
    </>
  );
}
