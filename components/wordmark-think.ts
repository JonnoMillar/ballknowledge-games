/**
 * The logo thinks ("D, Think", picked by Jonno 2026-11-24): it looks left for it, pauses, blinks, and the eyes dip and rise up to the
 * right as the brows bend after them. Plays once on a `live` Wordmark inside `root` and ends exactly on the still mark.
 */
export const THINK_MS = 1800;

// Both brows are one shape: a band along an arc, its ends cut square to it. Only its bend, lift and drift change, never its thickness.
const BROW = { L: { mx: 109.5, my: 158, len: 121, rot: 0 }, R: { mx: 296.066, my: 130.356, len: 137.231, rot: -3.5035 } };
type Side = keyof typeof BROW;
function band(b: (typeof BROW)[Side], s: number, dy: number, dx: number): string {
  const c = Math.cos((b.rot * Math.PI) / 180), sn = Math.sin((b.rot * Math.PI) / 180), f = (n: number) => n.toFixed(3);
  const p = (x: number, y: number) => `${f(b.mx + dx + x * c - y * sn)} ${f(b.my + dy + x * sn + y * c)}`;
  if (s < 0.05) return `M${p(-b.len / 2, -7)}L${p(b.len / 2, -7)}L${p(b.len / 2, 7)}L${p(-b.len / 2, 7)}Z`;
  const R = ((b.len * b.len) / 4 + s * s) / (2 * s), th = Math.asin(b.len / (2 * R)), k = R - s;
  const q = (r: number, a: number) => p(r * Math.sin(a), k - r * Math.cos(a));
  return `M${q(R + 7, -th)}A${f(R + 7)} ${f(R + 7)} 0 0 1 ${q(R + 7, th)}L${q(R - 7, th)}A${f(R - 7)} ${f(R - 7)} 0 0 0 ${q(R - 7, -th)}Z`;
}
/** When, how bent, how low, how far across; `out` eases into this one quickly. */
type Key = [at: number, bend: number, y: number, x: number, out?: 1];
const BENDS: Record<Side, Key[]> = {
  L: [[0, 0, 0, 0], [0.05, 0, 0, 0], [0.22, 22, -5, -7, 1], [0.46, 23, -6, -8], [0.72, 0, 0, 4], [0.88, 0, 0, 1], [1, 0, 0, 0]],
  R: [[0, 0, 4, 0], [0.05, 0, 4, 0], [0.22, 0, 4, -4, 1], [0.46, 0, 4, -5], [0.76, 25.2045, -5, 7, 1], [0.9, 25.2045, 1, 1], [1, 25.2045, 0, 0]],
};
function bendAt(track: Key[], x: number): [number, number, number] {
  for (let i = 1; i < track.length; i++) {
    const a = track[i - 1]!, b = track[i]!;
    if (x > b[0]) continue;
    const t = (x - a[0]) / (b[0] - a[0]), e = b[4] ? 1 - (1 - t) ** 3 : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e];
  }
  const l = track[track.length - 1]!;
  return [l[1], l[2], l[3]];
}

const T = (y: number) => `translate(0px,${y}px)`, OUT = 'cubic-bezier(.2,.8,.2,1)', IO = 'ease-in-out';
const MOVES: [string, Keyframe[]][] = [
  ['.wm-pup', [{ translate: '-20px 0' }, { offset: 0.05, translate: '-20px 0', easing: OUT }, { offset: 0.22, translate: '-38px 0', easing: IO }, { offset: 0.46, translate: '-41px 0', easing: 'cubic-bezier(.5,0,.4,1)' }, { offset: 0.8, translate: '4px 0', easing: IO }, { translate: '0 0' }]],
  ['.wm-pup', [{ transform: T(28) }, { offset: 0.05, transform: T(28), easing: OUT }, { offset: 0.22, transform: T(4), easing: IO }, { offset: 0.46, transform: T(-1), easing: IO }, { offset: 0.58, transform: T(11), easing: 'cubic-bezier(.3,0,.2,1)' }, { offset: 0.78, transform: T(-6), easing: IO }, { offset: 0.9, transform: T(-1), easing: IO }, { transform: 'none' }]],
  ['.wm-eye', [{ transform: 'none' }, { offset: 0.35, transform: 'none', easing: 'ease-in' }, { offset: 0.39, transform: 'scaleY(.06)', easing: 'ease-out' }, { offset: 0.44, transform: 'none' }, { transform: 'none' }]],
  ['.wm-gl', [{ translate: '0 0' }, { offset: 0.05, translate: '0 0', easing: OUT }, { offset: 0.24, translate: '-5px 1px', easing: IO }, { offset: 0.46, translate: '-6px 1px', easing: 'cubic-bezier(.45,0,.25,1)' }, { offset: 0.78, translate: '3px -1px', easing: IO }, { translate: '0 0' }]],
];

export function think(root: Element, delay = 0): Promise<unknown> {
  const opts: KeyframeAnimationOptions = { duration: THINK_MS, delay, fill: 'backwards' };
  const runs = MOVES.flatMap(([sel, kf]) => [...root.querySelectorAll(sel)].map((el) => el.animate(kf, opts)));
  const bends = [...root.querySelectorAll<SVGPathElement>('.wm-bend')], still = [...root.querySelectorAll<SVGElement>('.wm-brow')], clock = runs[0];
  if (!clock) return Promise.resolve();
  const draw = (x: number) => bends.forEach((el) => { const b = el.dataset.b as Side, [s, y, dx] = bendAt(BENDS[b], x); el.setAttribute('d', band(BROW[b], s, y, dx)); });
  const show = (bent: boolean) => { still.forEach((el) => { el.style.visibility = bent ? 'hidden' : ''; }); bends.forEach((el) => { el.style.display = bent ? '' : 'none'; }); };
  draw(0); show(true);
  const tick = () => {
    if (clock.playState !== 'running' && !clock.pending) return show(false);
    draw(Math.min(1, Math.max(0, (Number(clock.currentTime) - delay) / THINK_MS)));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return Promise.all(runs.map((r) => r.finished)).catch(() => {});
}
