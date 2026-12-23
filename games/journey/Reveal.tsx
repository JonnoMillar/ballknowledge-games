'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { money, reportValue, runScore } from '../../src/lib/run/score';
import type { Team } from '../../src/lib/run/recap';
import { Crest, lastName } from './report/bits';
import { buildScene, END, LANDS, loadArt, LOCK_HIT, standingOf, type Art, type RevealGame, type Scene } from './reveal-scene';
import './reveal.css';

/**
 * The end-of-run reveal, on a card of its own over the lobby, and the Report
 * (`children`) that follows it: under the card on a phone, beside it on a
 * laptop, once the card has settled. `how` it opens: 'play' grows out of
 * `from`, plays once and holds its last frame; 'open' grows out already
 * settled; 'land' is simply there (a finished day opened again). Replay plays
 * it from the top. A tap skips to the last frame; reduced motion starts on it.
 * What it draws is reveal-scene.ts; this is the clock, the card and the sound.
 */
/** A real deal of about this value (/api/run/deal): the club that paid, for whom, how much (£). */
interface Beside { team: Team; player: string; fee: number; more: boolean }
interface Run { r: number; games: readonly RevealGame[]; title: string }
export type How = 'play' | 'open' | 'land';

export function Reveal({ open, how, games, title, from, children }: {
  open: boolean; how: How; games: readonly RevealGame[]; title: string;
  /** What the card grows out of and goes back to (viewport px). */
  from?: () => DOMRect | undefined;
  children?: ReactNode;
}) {
  const [run, setRun] = useState<Run | null>(null); // held through the way out, when the lobby has already let go of it
  useEffect(() => {
    if (open && games.length) setRun({ r: runScore(games.map((g) => g.mark)), title, games });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return run ? <Card run={run} open={open} how={how} from={from} onGone={() => setRun(null)}>{children}</Card> : null;
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOUND = 'run.sound.v1';
const soundOn = () => { try { return localStorage.getItem(SOUND) === 'on'; } catch { return false; } };

function Card({ run, open, how, from, onGone, children }: { run: Run; open: boolean; how: How; from: (() => DOMRect | undefined) | undefined; onGone: () => void; children?: ReactNode }) {
  const card = useRef<HTMLDivElement>(null), stage = useRef<HTMLCanvasElement>(null), scrim = useRef<HTMLDivElement>(null), below = useRef<HTMLDivElement>(null), scroll = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {}), again = useRef<() => void>(() => {});
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(() => how === 'play' && !reduced());
  const [sound, setSound] = useState(soundOn);
  const [beside, setBeside] = useState<Beside | null>(null);

  /** The card laid over `from`: where it comes out of, and goes back to. */
  const tucked = () => {
    const a = from?.(), b = card.current!.getBoundingClientRect();
    return a && a.width ? `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` : 'translateY(16px)';
  };

  /** What is on the card: the scene and its buttons. */
  const inside = () => [...card.current!.children];

  useEffect(() => {
    const host = stage.current!, still = reduced() || how !== 'play', grown = !reduced() && how !== 'land';
    let scene: Scene | null = null, art: Art | null = null, t = still ? END : 0, raf = 0, last = 0, dead = false;
    const draw = () => { if (!art) return; if (!scene) host.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' }); scene = buildScene(host, host.clientWidth, host.clientHeight, art, run.games); scene.render(t); };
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

    again.current = () => {
      if (!scene || t < END) return;
      scroll.current!.scrollTo({ top: 0, behavior: 'smooth' });
      setPlaying(true);
      const s = scene;
      void host.animate({ opacity: 0 }, { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.then((out) => {
        if (dead) return;
        t = 0; s.render(0); out.cancel();
        last = performance.now(); raf = requestAnimationFrame(tick);
      }, () => {});
    };

    const grow = !grown ? null : card.current!.animate({ transform: [tucked(), 'none'], opacity: [0, 1, 1], offset: [0, 0.3, 1] } as PropertyIndexedKeyframes, { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    const comeIn = (e: Element, delay: number, duration: number, to = 1) => e.animate({ opacity: [0, to] }, { duration, delay, easing: 'ease-out', fill: 'backwards' });
    // The card comes in blank and covers the sheet before anything is written on it: never two reports at once.
    const entry = !grow ? [] : [grow, comeIn(scrim.current!, 0, 500, 0.6), comeIn(below.current!, 350, 400), ...inside().map((e) => comeIn(e, 260, 340))];
    // Drawn in its own face: wait for it, but never long.
    const face = document.fonts.load('900 40px "Valley Sans"').catch(() => {});
    void Promise.all([loadArt(), Promise.race([face, new Promise((ok) => window.setTimeout(ok, 1500))])]).then(async ([got]) => {
      if (dead) return;
      art = got;
      draw();
      if (t >= END) { setPlaying(false); return; }
      await grow?.finished.catch(() => {});
      if (dead || t >= END) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });

    // A face that came in later than that: written again in it.
    const late = () => { if (!dead && scene) draw(); };
    document.fonts.addEventListener('loadingdone', late);

    let w = host.clientWidth, h = host.clientHeight;
    const ro = new ResizeObserver(() => { if (scene && (host.clientWidth !== w || host.clientHeight !== h)) { w = host.clientWidth; h = host.clientHeight; draw(); } });
    ro.observe(host);
    fetch(`/api/run/deal?m=${reportValue(run.r).toFixed(1)}`).then((x) => (x.ok ? x.json() : null)).then((d) => { if (!dead) setBeside(d?.team ? d : null); }, () => {});
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') skip.current(); };
    addEventListener('keydown', key);
    if (soundOn()) audio.current = new AudioContext();
    return () => { dead = true; entry.forEach((a) => a.cancel()); cancelAnimationFrame(raf); ro.disconnect(); document.fonts.removeEventListener('loadingdone', late); removeEventListener('keydown', key); void audio.current?.close(); audio.current = null; };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  // Let go: the card clears, then goes back to where it came from.
  useEffect(() => {
    if (open) return;
    if (reduced()) { onGone(); return; }
    const fade = (e: Element, duration: number) => e.animate({ opacity: 0 }, { duration, easing: 'ease-in', fill: 'forwards' });
    const out = card.current!.animate({ transform: ['none', tucked()], opacity: [1, 1, 0], offset: [0, 0.8, 1] } as PropertyIndexedKeyframes, { duration: 460, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    const all = [out, fade(scrim.current!, 460), fade(below.current!, 240), ...inside().map((e) => fade(e, 240))];
    void out.finished.then(onGone, () => {});
    return () => all.forEach((a) => a.cancel());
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
      <div className="rv-scroll" ref={scroll}>
        <div className="rv-pair">
          <div className="rv-seat">
            <div className="rv-card" ref={card}>
              <canvas className="rv-stage" ref={stage} aria-hidden />
              <p className="rv-eb" aria-hidden>{run.title}</p>
              {beside ? (
                <p className={`rv-beside ${playing ? '' : 'is-on'}`}>
                  <span className="rv-sr">{beside.more ? 'More than' : 'About what'} {beside.team.name} paid for {beside.player}: </span>
                  <span className="rp-disc" aria-hidden><Crest team={beside.team} size={0} /></span><span aria-hidden>{lastName(beside.player)}</span><b>{money(beside.fee / 1e6).replace('.0m', 'm')}</b>
                </p>
              ) : null}
              <div className="rv-tools">
                {playing || reduced() ? null : (
                  <button type="button" aria-label="Replay" onClick={(e) => { e.stopPropagation(); again.current(); }}>
                    <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12a7 7 0 1 0 2.2-5.1M4.5 3.8v4h4" /></svg><span>Replay</span>
                  </button>
                )}
                <button type="button" aria-label="Sound" aria-pressed={sound} onClick={(e) => { e.stopPropagation(); toggle(); }}>
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{sound ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}</svg>
                </button>
              </div>
            </div>
          </div>
          <div className="rv-below" ref={below} inert={playing}><div className="rv-in">{children}</div></div>
        </div>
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
