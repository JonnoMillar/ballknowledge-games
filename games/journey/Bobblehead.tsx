'use client';
import { useEffect, useRef, type CSSProperties } from 'react';

/** Head and body are two pictures; the head sits on a damped spring (tilt and bounce). Tap to flick it. Still under reduced motion. */
const TAP = 150, HOVER = 60, HELLO = 80, IDLE = 26;

export function Bobblehead({ style, idle }: { style: CSSProperties; idle: boolean }) {
  const head = useRef<HTMLImageElement>(null);
  const flick = useRef<(p: number) => void>(() => {});
  useEffect(() => {
    let a = 0, va = 0, y = 0, vy = 0, t0 = 0, raf = 0;
    const step = (t: number) => {
      const dt = Math.min(0.03, Math.max(0.001, (t - t0) / 1000));
      t0 = t;
      va += (-190 * a - 2.1 * va) * dt; a += va * dt;
      vy += (-420 * y - 4 * vy) * dt; y += vy * dt;
      const calm = Math.abs(a) + Math.abs(va) / 14 + Math.abs(y) < 0.05;
      if (head.current) head.current.style.transform = calm ? '' : `translateY(${y}%) rotate(${a}deg)`;
      raf = calm ? 0 : requestAnimationFrame(step);
    };
    flick.current = (p) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      va += (Math.random() < 0.5 ? -1 : 1) * p; vy += p * 0.11;
      if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(step); }
    };
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    if (!idle) return;
    const hello = window.setTimeout(() => flick.current(HELLO), 700), now = window.setInterval(() => flick.current(IDLE), 9000);
    return () => { clearTimeout(hello); clearInterval(now); };
  }, [idle]);
  return (
    <button type="button" className="rm-bob" style={style} aria-label="Flick the bobblehead" onClick={() => flick.current(TAP)}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') flick.current(HOVER); }}>
      <img src="/journey/room/bob-body.webp" alt="" draggable={false} />
      <img ref={head} className="hd" src="/journey/room/bob-head.webp" alt="" draggable={false} />
    </button>
  );
}
