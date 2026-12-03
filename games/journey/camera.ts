import { H, W } from './board';

/**
 * One camera over the room: translate + scale on the scene, van Wijk & Nuij's
 * smooth zoom-and-pan between views (journey.md section 5), run on the
 * compositor as sampled keyframes. A view is [centre x, centre y, world width
 * on screen]. The room round a game darkens to a vignette as the camera
 * closes in. Reduced motion: a short fade through paper, no move.
 */
export type ViewKey = 'board' | 'report' | number;
type View = [number, number, number];
type Rect = { x0: number; x1: number; y0: number; y1: number };
export interface Camera { set(k: ViewKey): void; fly(k: ViewKey, walk?: SVGPathElement[]): Promise<void>; refit(): void }

const HUD = 84; // room the in-game note takes at the top

export function createCamera({ vp, world, vig, frame, cork, item }: {
  vp: HTMLElement; world: HTMLElement; vig: HTMLElement; frame: Rect; cork: Rect; item: (i: number) => [number, number, number, number];
}): Camera {
  const vw = () => vp.clientWidth, vh = () => vp.clientHeight;
  let cur: View = [W / 2, H / 2, W], at: ViewKey = 'board', anim: Animation | null = null;

  const boardView = (): View => { // cover the frame
    const w = ((frame.x1 - frame.x0) / 100) * W, h = ((frame.y1 - frame.y0) / 100) * H, s = Math.max(vw() / w, vh() / h);
    return [(frame.x0 / 100) * W + w / 2, (frame.y0 / 100) * H + vh() / s / 2, vw() / s];
  };
  const fitView = (x0: number, y0: number, rw: number, rh: number, top: number, m: number, bot = 0): View => {
    const s = Math.min((vw() - 2 * m) / rw, (vh() - top - bot - 2 * m) / rh);
    return [x0 + rw / 2, y0 + rh / 2 - (top - bot) / 2 / s, vw() / s];
  };
  const viewFor = (k: ViewKey): View => {
    if (k === 'board') return boardView();
    if (k === 'report') return fitView((cork.x0 / 100) * W, (cork.y0 / 100) * H, ((cork.x1 - cork.x0) / 100) * W, ((cork.y1 - cork.y0) / 100) * H, 0, 16);
    const [x, y, rw, rh] = item(k);
    return fitView(x, y, rw, rh, HUD, Math.max(16, vw() * 0.02));
  };
  const xf = ([cx, cy, w]: View) => { const s = vw() / w; return `translate(${vw() / 2 - cx * s}px, ${vh() / 2 - cy * s}px) scale(${s})`; };
  const vigOf = ([, , w]: View) => Math.min(1, Math.max(0, (boardView()[2] / w - 1.8) / 2.2));
  const set = (v: View) => { cur = v; world.style.transform = xf(v); vig.style.opacity = String(vigOf(v)); };

  function vanWijk(p0: View, p1: View, rho = 1.2) {
    const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1, dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, r2 = rho * rho, r4 = r2 * r2;
    if (d2 < 1e-6) { const S = Math.log(w1 / w0) / rho; return { S, at: (t: number): View => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] }; }
    const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
    const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (q1 - q0) / rho;
    return { S, at: (t: number): View => { const s = t * S, c0 = Math.cosh(q0), u = (w0 / (r2 * d1)) * (c0 * Math.tanh(rho * s + q0) - Math.sinh(q0)); return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(rho * s + q0)]; } };
  }
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const walkKf = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];

  // A tap during a move skips to its end.
  vp.addEventListener('pointerdown', () => { anim?.finish(); });

  async function fly(to: ViewKey, walk: SVGPathElement[] = []): Promise<void> {
    const target = viewFor(to);
    if (anim) { const prev = anim; anim = null; prev.cancel(); } // one flight at a time: the newest wins
    if (reduced()) {
      set(target); walk.forEach((p) => { p.style.strokeDashoffset = '0'; }); at = to;
      return;
    }
    const path = vanWijk(cur, target), N = 48;
    // Floors (ms): into the first game 800, game to game 1100, the report 1400.
    const floor = to === 'report' ? 1400 : typeof to === 'number' && typeof at === 'number' ? 1100 : 800;
    const dur = Math.min(1800, Math.max(floor, Math.abs(path.S) * 600));
    const frames: Keyframe[] = [], vframes: Keyframe[] = [];
    for (let k = 0; k <= N; k++) { const v = path.at(ease(k / N)); frames.push({ transform: xf(v) }); vframes.push({ opacity: vigOf(v) }); }
    world.style.willChange = 'transform';
    const opts: KeyframeAnimationOptions = { duration: dur, easing: 'linear', fill: 'forwards' };
    const mine = world.animate(frames, opts);
    anim = mine;
    const others = [vig.animate(vframes, opts), ...walk.map((p) => p.animate(walkKf, { ...opts, easing: 'cubic-bezier(.45,0,.55,1)' }))];
    await mine.finished.catch(() => {});
    if (anim !== mine) { others.forEach((x) => x.cancel()); return; } // a newer flight took over
    set(target);
    walk.forEach((p) => { p.style.strokeDashoffset = '0'; });
    [mine, ...others].forEach((x) => x.cancel());
    world.style.willChange = ''; // re-rasterise crisp at the landed scale
    anim = null; at = to;
  }

  return { set: (k) => { at = k; set(viewFor(k)); }, fly, refit: () => { anim?.finish(); set(viewFor(at)); } };
}
