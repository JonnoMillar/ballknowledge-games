'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { money, reportValue, runScore } from '../../src/lib/run/score';
import type { Team } from '../../src/lib/run/recap';
import { Disc, lastName } from './report/bits';
import { buildScene, loadArt, standingOf, timesFor, type Art, type RevealGame, type Scene } from './reveal-scene';
import './reveal.css';

/**
 * The end-of-run reveal, chalked straight onto the board, and the Report
 * (`children`) after it: under it on a phone, beside it on a laptop, once the
 * scene has settled and stepped aside. `how` it opens: 'play' plays once and
 * holds its last frame; 'settled' starts there (a finished day opened again,
 * or reduced motion). Replay plays it from the top; a tap skips to the end.
 * What it draws is reveal-scene.ts; this is the clock, the layout and the sound.
 */

/** A real deal of about this value (/api/run/deal): the club that paid, for whom, how much (£). */
interface Beside { team: Team; player: string; fee: number; more: boolean }
interface Run { r: number; games: readonly RevealGame[] }
export type How = 'play' | 'settled';

/** Sound: off until the player turns it on, then kept. */
const SOUND = 'run.sound.v1';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundOn = () => { try { return localStorage.getItem(SOUND) === 'on'; } catch { return false; } };

export function Reveal({ how, games, title, children }: { how: How; games: readonly RevealGame[]; title: string; children?: ReactNode }) {
  const stage = useRef<HTMLCanvasElement>(null), scroll = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {}), again = useRef<() => void>(() => {});
  const audio = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(() => how === 'play' && !reduced());
  const [sound, setSound] = useState(soundOn);
  const [beside, setBeside] = useState<Beside | null>(null);
  const [run] = useState<Run>(() => ({ r: runScore(games.map((x) => x.mark)), games })), T = timesFor(games.length);

  useEffect(() => {
    const host = stage.current!, still = reduced() || how !== 'play', END = T.end;
    let scene: Scene | null = null, art: Art | null = null, t = still ? END : 0, raf = 0, last = 0, dead = false;
    const draw = () => { if (!art) return; if (!scene) host.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' }); scene = buildScene(host, host.clientWidth, host.clientHeight, art, run.games); host.parentElement!.style.setProperty('--slot', `${scene.slot}px`); scene.render(t); };
    const tick = (now: number) => {
      const was = t;
      t = Math.min(END, t + Math.min(100, now - last)); // a hidden tab stops the clock, it does not skip the show
      last = now;
      T.land.forEach((at, k) => { if (was < at && t >= at) tone(audio.current, 523.25 * 2 ** (k / 6), 0, 0.12, 0.18); });
      if (was < T.lock && t >= T.lock) chord(audio.current);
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

    // Drawn in its own face: wait for it, but never long.
    const face = Promise.all([document.fonts.load('900 40px "Valley Sans"'), document.fonts.load('40px "Biro Hand"')]).catch(() => {});
    void Promise.all([loadArt(run.games.map((x) => x.id)), Promise.race([face, new Promise((ok) => window.setTimeout(ok, 1500))])]).then(([got]) => {
      if (dead) return;
      art = got;
      draw();
      if (t >= END) { setPlaying(false); return; }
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
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); document.fonts.removeEventListener('loadingdone', late); removeEventListener('keydown', key); void audio.current?.close(); audio.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle() {
    const on = !sound;
    setSound(on);
    try { localStorage.setItem(SOUND, on ? 'on' : 'off'); } catch { /* private window: this reveal only */ }
    if (on) { audio.current = new AudioContext(); chord(audio.current); } else { void audio.current?.close(); audio.current = null; }
  }

  return (
    <section className={`rv ${playing ? 'is-playing' : ''}`} aria-label="Your report" onClick={() => skip.current()}>
      <p className="rv-sr" role="status">Valued at {money(reportValue(run.r))}. {standingOf(run.r)} on our scale.</p>
      <div className="rv-scroll" ref={scroll}>
        <div className="rv-pair">
          <div className="rv-seat">
            <div className="rv-card">
              <canvas className="rv-stage" ref={stage} aria-hidden />
              <p className="rv-eb" aria-hidden>{title}</p>
              {beside ? (
                <p className={`rv-beside ${playing ? '' : 'is-on'}`}>
                  <span className="rv-sr">{beside.more ? 'More than' : 'About what'} {beside.team.name} paid for {beside.player}: </span>
                  <Disc team={beside.team} /><span aria-hidden>{lastName(beside.player)}</span><b>{money(beside.fee / 1e6).replace('.0m', 'm')}</b>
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
          <div className="rv-below" inert={playing}><div className="rv-in">{children}</div></div>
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
