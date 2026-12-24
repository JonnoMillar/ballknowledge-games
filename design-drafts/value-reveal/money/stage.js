/* Shared by both takes: the sprites, the coins, the curve, the figure, the clock and the sound.
   The money is the site's own (calc.js is src/lib/run/score.ts and reveal-scene.ts, bundled). Everything is a pure function of time. */
const $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, d) => clamp((t - a) / d), lerp = (a, b, u) => a + (b - a) * u;
const eOut = (u) => 1 - (1 - u) ** 3, eIn = (u) => u ** 3, eIO = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2), eBack = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const GAMES = ['rumours', 'link', 'shot', 'mole', 'order', 'season'];
const art = {};
const PLATES = ['room', ...GAMES.map((n) => `icon-${n}`)];
const load = (names) => Promise.all(names.map((n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok((art[n] = i)); i.onerror = no; i.src = `art/${n}.webp`; })));

/** What a score is worth, from the site's own code. */
function sums(r) {
  const marks = CALC.marksFor(r), add = CALC.boosts(marks), total = Number(CALC.reportValue(CALC.runScore(marks)).toFixed(1));
  const base = Math.round((total - add.reduce((a, b) => a + b, 0)) * 10) / 10;
  return { r, marks, add, total, base, standing: CALC.standingOf(r), dots: CALC.crowd(r) };
}

// ---------- coins ----------
const CELL = 160, FR = 24;
let shade;
/** A coin whose face points along n (camera space: x right, y up, z to the viewer). `u` is its radius in px. */
function drawCoin(g, x, y, u, tilt, spin, row = 0, alpha = 1) {
  const f = ((Math.round((tilt / Math.PI) * FR) % FR) + FR) % FR, s = u * 2.12;
  g.globalAlpha = alpha;
  if (spin) { g.save(); g.translate(x, y); g.rotate(spin); g.drawImage(row === 'shade' ? shade : art.coins, f * CELL, row === 'shade' ? 0 : row * CELL, CELL, CELL, -s / 2, -s / 2, s, s); g.restore(); }
  else g.drawImage(row === 'shade' ? shade : art.coins, f * CELL, row === 'shade' ? 0 : row * CELL, CELL, CELL, x - s / 2, y - s / 2, s, s);
  g.globalAlpha = 1;
}
function makeShade() {
  shade = document.createElement('canvas'); shade.width = CELL * FR; shade.height = CELL;
  const g = shade.getContext('2d'); g.drawImage(art.coins, 0, 0, CELL * FR, CELL, 0, 0, CELL * FR, CELL); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a0f02'; g.fillRect(0, 0, shade.width, CELL);
}
/** A glint: four thin points of light. */
function glint(g, x, y, s, a) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.5); q.addColorStop(0, 'rgba(255,250,225,1)'); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, s * 0.5, 0, 7); g.fill();
  g.fillStyle = '#fffbe9'; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, 0, 0, -s * 0.07); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s * 0.07); g.quadraticCurveTo(0, 0, -s, 0); g.fill(); g.rotate(Math.PI / 2); }
  g.restore();
}

// ---------- the room: one painted plate (2400 x 2160), and the camera on it ----------
/** The money lands on the sunny end of the desk; for the curve the camera moves up and across to the navy board. */
function room(W, H) {
  const k = Math.max(W / 800, H / 1470), w = W / k, h = H / k;
  const a = { x: Math.max(0, 400 - w / 2), y: 2160 - h }, b = { x: 1928 - w / 2, y: Math.max(0, 1431 - (H * 0.885) / k) };
  return {
    k, desk: H - 222 * k, floor: (1431 - b.y - 40) * k, rail: (1505 - b.y) * k,
    /** How far the room has moved on screen: `u` 0 on the desk, 1 on the board. */
    pan: (u) => ({ x: (a.x - lerp(a.x, b.x, u)) * k, y: (a.y - lerp(a.y, b.y, u)) * k }),
    draw(g, u) { const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u); g.drawImage(art.room, x, y, w, h, 0, 0, W, H); const q = g.createLinearGradient(0, 0, 0, H * 0.27); q.addColorStop(0, 'rgba(6,26,66,.92)'); q.addColorStop(0.6, 'rgba(6,26,66,.7)'); q.addColorStop(1, 'rgba(6,26,66,0)'); g.globalAlpha = lerp(0.35, 1, u); g.fillStyle = q; g.fillRect(0, 0, W, H * 0.27); g.globalAlpha = 1; },
  };
}
/** The game that is paying: its magnet flies in, tips, and goes; the boost stands beside it. */
function magnet(g, i, a, hold, W, H, M, { size, y, tipAt = 260, tip: lean = 0.95, say }) {
  if (a < 0 || a > hold + 260) return;
  const side = i % 2 ? 1 : -1, inn = eBack(seg(a, 0, 330)), out = eIn(seg(a, hold - 90, 260)), tip = eIO(seg(a, tipAt, 280)) * (1 - eIO(seg(a, hold - 260, 240))), im = art[`icon-${GAMES[i]}`];
  g.save(); g.translate(W / 2 + side * (W * 0.26 + (1 - inn + out) * W * 0.62), y); g.rotate(-side * tip * lean); g.shadowColor = 'rgba(8,20,34,.5)'; g.shadowBlur = 16; g.shadowOffsetX = 5; g.shadowOffsetY = 9; g.drawImage(im, -size / 2, -size / 2, size, (size * im.height) / im.width); g.restore();
  const p = seg(a, say, 240); word(g, `+${CALC.money(M.add[i])}`, W / 2 - side * W * 0.21, y + (1 - eOut(p)) * 16, W * 0.096, { a: p * (1 - out), fill: '#FFCB3D' });
}

// ---------- the curve ----------
const AXIS0 = 15, AXIS1 = 105, BIN = 5;
/** Where each of the 100 coins stands: yours last. */
function curve(M, W, floor, width = 0.88, maxH = 1e9) {
  const x0 = Math.max(AXIS0 + BIN, M.r), tall = Math.max(...M.dots.map((d) => d.row)) + 1;
  let pw = W * width, bw = (pw * BIN) / (AXIS1 - AXIS0);
  const rise = Math.min(bw * 0.93, maxH / tall);
  const left = (W - pw) / 2, at = (d) => ({ x: left + ((x0 - BIN + d.col * BIN - AXIS0) / (AXIS1 - AXIS0)) * pw + bw / 2, y: floor - (d.row + 0.5) * rise, col: d.col, row: d.row });
  return { u: bw * 0.485, others: M.dots.filter((d) => !d.you).map(at).sort((a, b) => a.row - b.row || a.x - b.x), you: at(M.dots.find((d) => d.you)), top: floor - tall * rise, left, pw };
}

/** Where you stand, over your coin, with a line down to it. `hit` is ms since the coin landed. */
function standing(g, M, cv, hit, x, y, W, H) {
  if (hit <= 60) return;
  const px = Math.min(W * 0.098, H * 0.06), sy = Math.max(cv.top - px * 1.25, H * 0.25); g.font = `900 ${px}px "Valley Sans"`; const half = g.measureText(M.standing).width / 2 + 14;
  word(g, M.standing, clamp(x, half, W - half), sy, px * eBack(seg(hit, 60, 320)), { a: seg(hit, 60, 160) });
  g.save(); g.strokeStyle = '#FFFDF5'; g.lineWidth = 2; g.globalAlpha = seg(hit, 200, 200); g.beginPath(); g.moveTo(x, sy + px * 0.72); g.lineTo(x, y - cv.u * 1.5); g.stroke(); g.restore();
}

// ---------- sound: off until asked ----------
let ac = null, on = false;
const tone = (f, d, v, type = 'sine', at = 0) => { if (!on || !ac) return; const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); };
const clink = () => { const f = 3100 + Math.random() * 2400; tone(f, 0.09, 0.018); tone(f * 1.47, 0.06, 0.011); };
const thud = (v = 0.25) => { tone(74, 0.22, v); tone(48, 0.3, v * 0.8); };
const win = () => [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.7, 0.06, 'triangle', k * 0.05));

// ---------- the clock and the frame ----------
/** `build(size, M)` returns { end, draw(g, t), figure(t), cues: [[ms, fn]] }. */
async function run(names, build) {
  await Promise.all([load(names), document.fonts.load('900 60px "Valley Sans"').catch(() => 0)]);
  makeShade();
  const cv = $('canvas'), g = cv.getContext('2d'), q = new URLSearchParams(location.search);
  let M = sums(Number(q.get('r')) || 74), sc, t0 = 0, last = -1, raf = 0;
  const size = () => { const b = $('#stage').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); cv.width = b.width * d; cv.height = b.height * d; g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high'; $('#stage').style.setProperty('--w', `${Math.min(b.width, b.height * 0.62)}px`); return { W: b.width, H: b.height }; };
  const make = () => { sc = build(size(), M); };
  const paint = (t) => { const b = $('#stage'); g.clearRect(0, 0, b.clientWidth, b.clientHeight); sc.draw(g, t); };
  const tick = (now) => { const t = Math.max(0, Math.min(now - t0, sc.end + 6000)); for (const [ms, f] of sc.cues) if (ms > last && ms <= t) f(); last = t; paint(t); if (t < sc.end + 6000) raf = requestAnimationFrame(tick); };
  const play = () => { cancelAnimationFrame(raf); last = -1; t0 = performance.now() + 250; raf = requestAnimationFrame(tick); };
  make();
  window.seek = (t) => { cancelAnimationFrame(raf); paint(t); }; window.END = () => sc.end;
  addEventListener('resize', () => { make(); paint(last); });
  $('#replay').onclick = play;
  $('#sound').onclick = () => { on = !on; ac ??= new AudioContext(); ac.resume(); $('#sound').textContent = on ? 'Sound on' : 'Sound off'; };
  document.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { M = sums(Number(b.dataset.r)); mark(); make(); play(); }; });
  const mark = () => document.querySelectorAll('[data-r]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === M.r)));
  mark();
  if (!q.has('hold')) play();
}

/** The figure: rolls while money lands, turns gold on the lock. Written on the canvas so it sits in the same light as the money. */
function figure(g, x, y, px, value, gold, pop = 1, sweep = -1) {
  const text = `£${value.toFixed(1)}m`;
  g.save(); g.translate(x, y); g.scale(pop, pop); g.font = `900 ${px}px "Valley Sans", system-ui`; g.textBaseline = 'middle';
  // Digits in equal cells, so nothing jitters while it rolls.
  const wide = Math.max(...'0123456789'.split('').map((c) => g.measureText(c).width)), cw = (c) => (/\d/.test(c) ? lerp(wide, g.measureText(c).width, gold) : g.measureText(c).width);
  const w = [...text].reduce((a, c) => a + cw(c), 0);
  let cx = -w / 2; const each = (f) => { cx = -w / 2; for (const c of text) { const k = cw(c); f(c, cx + (k - g.measureText(c).width) / 2); cx += k; } };
  g.lineJoin = 'round'; g.lineWidth = px * 0.17; g.strokeStyle = '#1B2230'; each((c, a) => g.strokeText(c, a, px * 0.035)); g.lineWidth = px * 0.12; each((c, a) => g.strokeText(c, a, px * 0.08));
  g.fillStyle = '#FFFDF5'; each((c, a) => g.fillText(c, a, 0));
  if (gold > 0) { const q = g.createLinearGradient(0, -px * 0.45, 0, px * 0.45); q.addColorStop(0, '#FFE58A'); q.addColorStop(0.5, '#FFC22E'); q.addColorStop(1, '#F09A12'); g.globalAlpha = gold; g.fillStyle = q; each((c, a) => g.fillText(c, a, 0)); g.globalAlpha = 1; }
  if (sweep > 0 && sweep < 1) { const p = lerp(-w * 0.75, w * 0.75, sweep), q = g.createLinearGradient(p - px * 0.5, -px * 0.2, p + px * 0.5, px * 0.2); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; each((c, a) => g.fillText(c, a, 0)); }
  g.restore();
}
/** A word on the scene: cream, edged in ink. */
function word(g, s, x, y, px, { align = 'center', a = 1, fill = '#FFFDF5', face = 'Valley Sans', weight = 900, edge = 0.18 } = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `${weight} ${px}px "${face}", system-ui`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (edge) { g.lineWidth = px * edge; g.strokeStyle = '#1B2230'; g.strokeText(s, x, y + px * 0.03); }
  g.fillStyle = fill; g.fillText(s, x, y); g.restore();
}
