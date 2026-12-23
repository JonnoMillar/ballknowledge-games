'use client';
import { useLayoutEffect, useRef } from 'react';
import { ord } from '../lib/fact';
import type { RunSeasonView } from '../server';
import { Crest } from './Clue';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The final table as a strip, 1st to last: crests in the places filled in so
 * far, this club's own place marked. A crest that arrives comes from its
 * button in the grid of clubs (`data-club`), the guessed one first.
 */
export default function Table({ v }: { v: RunSeasonView }) {
  const list = useRef<HTMLOListElement>(null);
  const had = useRef<Set<string> | null>(null);
  const guess = v.guesses.at(-1)?.club;
  /** Where each crest in the grid stood, read while the grid was still there. */
  const from = useRef(new Map<string, DOMRect>());

  useLayoutEffect(() => {
    const el = list.current!;
    const now = new Set(v.table.flatMap((c) => (c ? [c.club] : [])));
    const seen = had.current;
    had.current = now;
    if (seen && !calm()) {
      const come = [...now].filter((c) => !seen.has(c)).sort((a, b) => Number(b === guess) - Number(a === guess));
      come.forEach((c, i) => {
        const img = el.querySelector<HTMLElement>(`[data-place="${CSS.escape(c)}"] img`), start = from.current.get(c);
        if (!img || !start) return;
        const end = img.getBoundingClientRect();
        // On a laptop the whole sheet is zoomed: a moved pixel is this many on screen.
        const zoom = end.width / (img.offsetWidth || end.width) || 1;
        const x = (start.x + start.width / 2 - end.x - end.width / 2) / zoom, y = (start.y + start.height / 2 - end.y - end.height / 2) / zoom;
        img.animate([{ transform: `translate(${x}px, ${y}px) scale(${start.width / end.width})`, zIndex: 3 }, { transform: 'none', zIndex: 3 }],
          { duration: 520, delay: i ? 260 + i * 60 : 0, easing: 'cubic-bezier(.3, 0, .15, 1)', fill: 'backwards' });
      });
    }
    from.current = new Map([...document.querySelectorAll<HTMLElement>('.run-season__club')].flatMap((b) => {
      const img = b.querySelector('img');
      return img ? [[b.dataset.club!, img.getBoundingClientRect()] as const] : [];
    }));
  }, [v, guess]);

  return (
    <ol ref={list} className="run-season__table" aria-label="Final table">
      {v.table.map((c, i) => {
        const place = i + 1, me = place === v.finish;
        const missed = c && v.guesses.some((g) => !g.right && g.club === c.club);
        return (
          <li key={place} data-place={c?.club} title={c?.name} className={`${me ? 'is-me' : ''}${missed ? ' is-missed' : ''}`}
            aria-label={`${ord(place)}: ${c ? c.name : me ? 'the club to name' : 'not shown'}`}>
            <span className="run-season__place">{place}</span>
            {c ? <Crest q={c.q} size={24} /> : me ? <b>?</b> : null}
          </li>
        );
      })}
    </ol>
  );
}
