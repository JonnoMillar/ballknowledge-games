'use client';
import { useEffect, useRef } from 'react';
import { gradeRank, type Grade } from '../../../src/lib/chain/grade';
import { seeded } from '../../../src/lib/seeded';

/**
 * What lands with a grade: chalk rays struck out from the name, then chalk
 * dust thrown off the board and falling. The rarer the pick, the more of it:
 * Basic is a puff, Elite fills the board twice. Every speck is worked out
 * from its start (seeded), so it is the same show each time.
 */
const DUST = [10, 36, 80, 170, 340] as const;
const RAYS = [0, 0, 10, 16, 24] as const;
const REACH = [90, 170, 260, 360, 520] as const;
/** The chalks on the ledge: an Elite throws all of them. */
const STICKS = ['#FBF1DD', '#8BDB8F', '#6FC3F7', '#C79BFF', '#FFC83D', '#FF9E9E'] as const;
export const GRADE_CHALK: Record<Grade, string> = { basic: '#D6CEBD', decent: '#8BDB8F', solid: '#6FC3F7', sharp: '#C79BFF', elite: '#FFC83D' };

interface Speck { a: number; v: number; r: number; at: number; life: number; c: string; spin: number }

export default function Burst({ grade }: { grade: Grade }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const n = gradeRank(grade);
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d');
    if (!c || !g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = w * dpr; c.height = h * dpr;
    const rand = seeded(`burst:${grade}`), reach = REACH[n]! * Math.min(1, w / 1100), own = GRADE_CHALK[grade];
    const waves = n === 4 ? 2 : 1;
    const dust: Speck[] = Array.from({ length: DUST[n]! }, (_, i) => ({
      a: rand() * Math.PI * 2, v: reach * (0.35 + rand() * 1.05), r: 0.8 + rand() ** 3 * 4.2, at: (i % waves) * 420 + rand() * 60,
      life: 900 + rand() * 900, c: n === 4 && rand() < 0.62 ? STICKS[Math.floor(rand() * STICKS.length)]! : rand() < 0.25 ? STICKS[0] : own, spin: rand() * 6,
    }));
    const end = Math.max(...dust.map((d) => d.at + d.life)), t0 = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const t = now - t0;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.translate(w / 2, h / 2);
      for (const d of dust) {
        const u = (t - d.at) / d.life;
        if (u <= 0 || u >= 1) continue;
        const out = d.v * (1 - (1 - u) ** 3), fall = 190 * u * u;
        g.globalAlpha = Math.min(1, (1 - u) * 1.6) * 0.95;
        g.fillStyle = d.c;
        g.save();
        g.translate(Math.cos(d.a) * out, Math.sin(d.a) * out * 0.8 + fall);
        g.rotate(d.spin + u * 2);
        // A crumb of chalk, not a dot: three uneven corners.
        g.beginPath(); g.moveTo(-d.r, -d.r * 0.5); g.lineTo(d.r * 0.9, -d.r * 0.7); g.lineTo(d.r * 0.4, d.r); g.lineTo(-d.r * 0.6, d.r * 0.6); g.fill();
        g.restore();
      }
      if (t < end) raf = requestAnimationFrame(draw); else g.clearRect(-w, -h, 2 * w, 2 * h);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [grade, n]);
  const rand = seeded(`rays:${grade}`), rays = RAYS[n]!;
  return (
    <span className="step-burst" aria-hidden>
      <canvas ref={ref} />
      {rays ? (
        <svg viewBox="-100 -100 200 200">
          {Array.from({ length: rays }, (_, i) => {
            const a = (i / rays) * Math.PI * 2 + (rand() - 0.5) * 0.12, from = 56 + rand() * 5, to = from + 14 + rand() * 12 + (i % 2) * n * 4;
            const c = n === 4 ? STICKS[i % STICKS.length]! : GRADE_CHALK[grade];
            return <line key={i} x1={Math.cos(a) * from} y1={Math.sin(a) * from} x2={Math.cos(a) * to} y2={Math.sin(a) * to} pathLength={1} stroke={c} style={{ animationDelay: `${i * 9}ms` }} />;
          })}
        </svg>
      ) : null}
    </span>
  );
}
