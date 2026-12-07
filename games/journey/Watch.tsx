'use client';
import { useEffect, useState } from 'react';
import { secondsToNextDaily } from '../../src/lib/daily';

const pad = (n: number) => String(n).padStart(2, '0');

/** The stopwatch on the wall counts down to the next daily run (local midnight): hours and minutes, the seconds on hover. */
export function Watch() {
  const [s, setS] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setS(secondsToNextDaily());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const label = s === null ? 'Time until the next daily run' : `Next daily run in ${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min`;
  return (
    <div className="jy-watch" role="timer" aria-label={label} title={label}>
      {s === null ? null : <span>{pad(Math.floor(s / 3600))}<i>:</i>{pad(Math.floor(s / 60) % 60)}<em>:{pad(s % 60)}</em></span>}
    </div>
  );
}
