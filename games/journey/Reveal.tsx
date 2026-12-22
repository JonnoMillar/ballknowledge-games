'use client';
import { useEffect, useRef, useState } from 'react';
import { money, reportValue, runScore } from '../../src/lib/run/score';
import { buildScene, END, LANDS, LOCK_HIT, marksFor, standingOf, type RevealGame, type Scene } from './reveal-scene';
import './reveal.css';

/**
 * The end-of-run reveal, on a card of its own over the lobby: give it the run
 * and `open`, and it grows out of `from`, plays once and holds its last frame
 * until `open` goes. A tap skips to that frame; reduced motion starts on it.
 * What it draws is reveal-scene.ts; this is the clock, the card and the sound.
 */
interface Run { r: number; games: readonly RevealGame[]; title: string }

export function Reveal({ open, r, games, title, from }: {
  open: boolean; r: number | null; games: readonly RevealGame[]; title: string;
  /** What the card grows out of and goes back to (viewport px). */
  from?: () => DOMRect | undefined;
}) {
  const [run, setRun] = useState<Run | null>(null); // held through the way out, when the lobby has already let go of it
  useEffect(() => {
    if (!open || r === null) return;
    const marks = games.map((g) => g.mark), shown = runScore(marks) === r ? marks : marksFor(r); // a previewed R (?reveal=74) has no marks behind it
    setRun({ r: runScore(shown), title, games: games.map((g, k) => ({ ...g, mark: shown[k]! })) });
  }, [open, r]); // eslint-disable-line react-hooks/exhaustive-deps
  return run ? <Card run={run} open={open} from={from} onGone={() => setRun(null)} /> : null;
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOUND = 'run.sound.v1';
const soundOn = () => { try { return localStorage.getItem(SOUND) === 'on'; } catch { return false; } };

function Card({ run, open, from, onGone }: { run: Run; open: boolean; from: (() => DOMRect | undefined) | undefined; onGone: () => void }) {
  const card = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), scrim = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(soundOn);

  /** The card laid over `from`: where it comes out of, and goes back to. */
  const tucked = () => {
    const a = from?.(), b = card.current!.getBoundingClientRect();
    return a && a.width ? `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` : 'translateY(16px)';
  };

  useEffect(() => {
    const host = stage.current!, still = reduced();
    let scene: Scene | null = null, t = still ? END : 0, raf = 0, last = 0, dead = false, line = '';
    const draw = () => { scene = buildScene(host, run); scene.deal(line); scene.render(t); };
    const tick = (now: number) => {
      const was = t;
      t = Math.min(END, t + Math.min(100, now - last)); // a hidden tab stops the clock, it does not skip the show
      last = now;
      LANDS.forEach((at, k) => { if (was < at && t >= at) tone(audio.current, 523.25 * 2 ** (k / 6), 0, 0.12, 0.18); });
      if (was < LOCK_HIT && t >= LOCK_HIT) chord(audio.current);
      scene!.render(t);
      if (t < END) raf = requestAnimationFrame(tick); else setPlaying(false);
    };
    skip.current = () => {
      if (t >= END) return;
      cancelAnimationFrame(raf);
      t = END;
      setPlaying(false);
      if (!scene) return;
      const s = scene;
      void host.animate({ opacity: 0 }, { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.then((out) => {
        if (dead) return;
        s.render(END); out.cancel();
        host.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' });
      }, () => {});
    };

    const grow = still ? null : card.current!.animate({ transform: [tucked(), 'none'], opacity: [0, 1, 1], offset: [0, 0.3, 1] } as PropertyIndexedKeyframes, { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    if (!still) scrim.current!.animate({ opacity: [0, 0.6] }, { duration: 500, easing: 'ease-out', fill: 'backwards' });
    // Measured in its own faces: wait for them, but never long.
    const own = getComputedStyle(host).fontFamily;
    const faces = Promise.all(['900 40px "Valley Sans"', `500 20px ${own}`, `700 20px ${own}`, `800 20px ${own}`].map((f) => document.fonts.load(f))).catch(() => {});
    void Promise.race([faces, new Promise((ok) => window.setTimeout(ok, 1500))]).then(async () => {
      if (dead) return;
      draw();
      if (t >= END) { setPlaying(false); return; }
      await grow?.finished.catch(() => {});
      if (dead || t >= END) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });

    let w = host.clientWidth, h = host.clientHeight;
    const ro = new ResizeObserver(() => { if (scene && (host.clientWidth !== w || host.clientHeight !== h)) { w = host.clientWidth; h = host.clientHeight; draw(); } });
    ro.observe(host);
    fetch(`/api/run/deal?m=${reportValue(run.r).toFixed(1)}`).then((x) => (x.ok ? x.json() : null)).then((d) => { line = d?.line ?? ''; scene?.deal(line); }, () => {});
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') skip.current(); };
    addEventListener('keydown', key);
    if (soundOn()) audio.current = new AudioContext();
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); void audio.current?.close(); audio.current = null; };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  // Let go: the card goes back to where it came from.
  useEffect(() => {
    if (open) return;
    if (reduced()) { onGone(); return; }
    const out = card.current!.animate({ transform: ['none', tucked()], opacity: [1, 1, 0], offset: [0, 0.8, 1] } as PropertyIndexedKeyframes, { duration: 460, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    scrim.current!.animate({ opacity: 0 }, { duration: 460, easing: 'ease-in', fill: 'forwards' });
    void out.finished.then(onGone, () => {});
    return () => out.cancel();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle() {
    const on = !sound;
    setSound(on);
    try { localStorage.setItem(SOUND, on ? 'on' : 'off'); } catch { /* private window: this reveal only */ }
    if (on) { audio.current = new AudioContext(); chord(audio.current); } else { void audio.current?.close(); audio.current = null; }
  }

  return (
    <section className={`rv ${playing ? 'is-playing' : ''}`} aria-label="Your report" onClick={() => skip.current()}>
      <p className="rv-sr" role="status">Valued at {money(reportValue(run.r))}. {standingOf(run.r)} on our scale.</p>
      <div className="rv-scrim" ref={scrim} />
      <div className="rv-card" ref={card}>
        <div className="rv-stage" ref={stage} aria-hidden />
        <button type="button" className="rv-sound" aria-label="Sound" aria-pressed={sound} onClick={(e) => { e.stopPropagation(); toggle(); }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{sound ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}</svg>
        </button>
      </div>
    </section>
  );
}

/** One soft note. Each boost is a step above the last; the lock is a chord. */
function tone(ac: AudioContext | null, hz: number, at: number, length: number, volume: number): void {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = 'triangle'; o.frequency.value = hz;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + length + 0.02);
}
const chord = (ac: AudioContext | null) => [523.25, 659.25, 783.99, 1046.5].forEach((hz, k) => tone(ac, hz, k * 0.035, 0.9, 0.09));
