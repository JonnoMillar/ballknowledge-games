'use client';
import { useEffect, useRef, useState } from 'react';
import Wordmark from '../../components/Wordmark';
import { think } from '../../components/wordmark-think';

/**
 * The way in: a wall of the beam's own wood, the logo on it, thinking. Once it has thought and the room behind is painted, the wood
 * rises to where the beam is and the logo rides up to its place on it. In the page's own HTML, so it is what a visit first paints.
 * Once a visit: not for a second page, a past day or a sample one, nor for anyone who asks for less motion.
 */
const SEEN = 'fs.opened';
const SKIP = `try{if(sessionStorage.getItem('${SEEN}')||location.search||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('op-seen')}catch(e){}`;
const RISE_MS = 820;

export default function Opening() {
  const root = useRef<HTMLDivElement>(null), logo = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const el = root.current!, mark = logo.current!;
    const seen = document.documentElement.classList.contains('op-seen');
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* private mode */ }
    if (seen) { setGone(true); return; }
    let off = false;
    const ready = new Promise<void>((done) => {
      const on = () => document.querySelector('.rm.is-ready .rm-wm') && document.querySelector('.rm.is-ready') ? (done(), true) : false;
      if (on()) return;
      const t = window.setInterval(() => { if (on() || off) clearInterval(t); }, 50);
    });
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]);
    void (async () => {
      await fonts;
      if (off) return;
      mark.style.opacity = '1';
      const thought = think(mark, 260);
      const tap = new Promise<void>((r) => el.addEventListener('pointerdown', () => r(), { once: true }));
      await Promise.all([Promise.race([thought, tap]), ready]);
      if (off) return;
      const to = document.querySelector('.rm-wm .wordmark')!.getBoundingClientRect(), from = mark.getBoundingClientRect();
      const head = document.querySelector('.rm-bar')!.getBoundingClientRect().height, k = to.height / from.height;
      const ease = 'cubic-bezier(.62,.02,.2,1)', opts: KeyframeAnimationOptions = { duration: RISE_MS, easing: ease, fill: 'forwards' };
      mark.animate({ transform: ['none', `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${k})`] }, opts);
      const wood = el.querySelector('.op-wood')!;
      await wood.animate({ transform: ['none', `translateY(${head - el.clientHeight}px)`] }, opts).finished.catch(() => {});
      await el.animate({ opacity: [1, 0] }, { duration: 160, fill: 'forwards' }).finished.catch(() => {});
      setGone(true);
    })();
    return () => { off = true; };
  }, []);
  if (gone) return null;
  return (
    <div ref={root} className="op" role="presentation">
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      <div className="op-wood" />
      <span ref={logo} className="op-logo"><Wordmark live /></span>
    </div>
  );
}
