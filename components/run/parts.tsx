'use client';
import { useEffect, useRef, useState } from 'react';
import { localDate, secondsToNextDaily } from '../../src/lib/daily';
import { MARK_WORD, type TaskMark } from '../../src/lib/run/score';

/** What the old report (Run.tsx) and the board's Report (games/journey/Report.tsx) share. */

/** Shape and lightness, never hue alone: a solid disc with a tick, a half disc, a hollow ring with a cross. */
export function Mark({ mark }: { mark: TaskMark }) {
  return (
    <span className={`run-mark run-mark--${mark}`} role="img" aria-label={MARK_WORD[mark]}>
      <svg viewBox="0 0 22 22" aria-hidden>
        {mark === 'clean' ? <path d="M6.2 11.4l3.2 3.2 6.4-6.8" /> : mark === 'miss' ? <path d="M7.6 7.6l6.8 6.8M14.4 7.6l-6.8 6.8" /> : null}
      </svg>
    </span>
  );
}

/** Share: a touch device's own share sheet, a copy elsewhere (and where the sheet cannot open). Returns what to say on the button for a moment, and the action. */
export function useShare(text: () => string): [string | null, () => Promise<void>] {
  const [said, setSaid] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [said, async () => {
    const line = text();
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text: line }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    const ok = await (navigator.clipboard?.writeText(line) ?? Promise.reject()).then(() => true, () => false);
    setSaid(ok ? 'Copied' : 'Couldn’t copy');
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(null), 1600);
  }];
}

/** Time to the next assignment, on the player's own clock; once it is here, the way to it. */
export function Countdown() {
  const [opened] = useState(() => localDate());
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (localDate(now) !== opened) return <p className="run-next"><a href="/">Today’s assignment is ready</a></p>;
  const mins = Math.ceil(secondsToNextDaily(now) / 60);
  return <p className="run-next">Next assignment in {mins >= 60 ? `${Math.floor(mins / 60)}h ` : ''}{mins % 60}m</p>;
}
