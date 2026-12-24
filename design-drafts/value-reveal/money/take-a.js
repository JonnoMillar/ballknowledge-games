/* Take A, "The pour": every game tips gold onto the desk. The heap hops on the lock, then its coins fly to the board and stand as the curve. */
const S = 0.3, C = 0.954, G = 12.5; // how far we look down on the desk, and gravity in heap units a second
const BEAT = [350, 1650, 2850, 3950, 4950, 5850], POUR = 430, LOCK = 7350, SPREAD = 8850, MINE = 11300;

run(['coins', ...PLATES], ({ W, H }, M) => {
  const R = rng(4711 + M.r), rm = room(W, H), u = Math.min(W * 0.52, H * 0.31), cx = W / 2, cy = rm.desk;
  const rc = 0.078, X = (x) => cx + x * u, Y = (y, z) => cy - y * u * C + z * u * S;
  const tile = Math.min(W * 0.36, H * 0.21), figY = H * 0.115, px = Math.min(W * 0.17, H * 0.1);

  // ---- the heap: a coin drops, rolls down until the slope holds it, and raises the ground there
  const gn = 64, cell = 2 / gn, hm = new Float32Array(gn * gn), at = (x, z) => { const i = Math.round((x + 1) / cell), j = Math.round((z + 1) / cell); return i < 0 || j < 0 || i >= gn || j >= gn ? 9 : hm[j * gn + i]; };
  const raise = (x, z, dh) => { for (let j = 0; j < gn; j++) for (let i = 0; i < gn; i++) { const d = Math.hypot(i * cell - 1 - x, j * cell - 1 - z); if (d < rc * 1.15) hm[j * gn + i] += dh * (1 - 0.5 * d / rc); } };
  const settle = (x, z) => { for (let n = 0; n < 60; n++) { let best = 0, bx = 0, bz = 0; const h = at(x, z); for (let a = 0; a < 8; a++) { const dx = Math.cos(a * 0.785) * 0.05, dz = Math.sin(a * 0.785) * 0.05, drop = h - at(x + dx, z + dz); if (drop > best && Math.hypot((x + dx) * 0.95, (z + dz) * 2.1) < 0.86) { best = drop; bx = dx; bz = dz; } } if (best < 0.029) break; x += bx; z += bz; } return [x, z]; };
  const count = clamp(Math.round(M.total * 3.8), 14, 640), coins = [];
  const per = M.add.map((a) => Math.max(a > 0 ? 1 : 0, Math.round((a / M.total) * count)));
  const land = (k, i, n) => {
    const side = k % 2 ? 1 : -1, spread = 0.16 + 0.1 * R(), a = R() * 6.283;
    const hx = Math.cos(a) * spread * R() * 1.6 - side * -0.05, hz = Math.sin(a) * spread * R() * 0.9, hy = at(hx, hz);
    const [x, z] = settle(hx, hz), y = at(x, z); raise(x, z, 0.021);
    const gx = (at(x - 0.06, z) - at(x + 0.06, z)) / 0.12, gz = (at(x, z - 0.06) - at(x, z + 0.06)) / 0.12, wob = y > 0.02 ? 0.42 : 0.07;
    let nx = clamp(gx, -0.7, 0.7) + (R() - 0.5) * wob * 2, nz = clamp(gz, -0.7, 0.7) + (R() - 0.5) * wob * 2, ny = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const up = ny * C - nz * S, to = ny * S + nz * C, c = { k, x, y: y + 0.012, z, hx, hy, hz, tilt: Math.acos(clamp(to, -1, 1)), spin: Math.atan2(nx, up), turns: 2 + Math.floor(R() * 4), h1: 0.09 + R() * 0.16, seed: R() };
    if (k >= 0) {
      const sx = cx + side * (W * 0.27 - tile * 0.34) + (R() - 0.5) * tile * 0.34, sy = H * 0.36 + (R() - 0.5) * 10;
      c.sx = (sx - cx) / u; c.sy = (cy - sy) / (u * C); c.T = Math.sqrt((2 * Math.max(0.05, c.sy - hy)) / G) * 1000;
      c.t0 = BEAT[k] + POUR + (n > 1 ? (i / n) ** 0.85 : 0) * clamp(180 + n * 6, 120, 640) + R() * 40;
    } else { c.t0 = -9999; c.T = 1; c.sx = hx; c.sy = 2; }
    c.b1 = 2000 * Math.sqrt((2 * c.h1) / G); c.b2 = c.b1 * 0.5; c.at = c.t0 + c.T;
    coins.push(c);
  };
  for (let i = 0; i < 3; i++) land(-1, i, 3);
  per.forEach((n, k) => { for (let i = 0; i < n; i++) land(k, i, n); });
  const first = per.map((_, k) => Math.min(...coins.filter((c) => c.k === k).map((c) => c.at), 1e9)), lastAt = per.map((_, k) => Math.max(...coins.filter((c) => c.k === k).map((c) => c.at), 0));

  // ---- the curve: every coin of the heap has a place in it; where there are too few, dull ones drop in
  const cv = curve(M, W, rm.floor, 0.88, H * 0.4), mine = coins.reduce((a, c) => (c.y > a.y + 0.001 || (c.y > a.y - 0.001 && c.z > a.z) ? c : a), coins[0]);
  let s = 0; const order = coins.filter((c) => c !== mine).sort((a, b) => b.y - a.y || a.x - b.x);
  order.forEach((c, i) => { c.slot = cv.others[i % 99]; c.extra = i >= 99; c.go = SPREAD + 60 + (c.slot.row * 46 + Math.abs(c.slot.x - W / 2) * 0.55) + c.seed * 130; });
  for (let i = order.length; i < 99; i++) coins.push({ slot: cv.others[i], rain: true, seed: R(), go: SPREAD + 260 + cv.others[i].row * 52 + R() * 160, turns: 3 });

  const now = { x: 0, y: 0, z: 0, tilt: 0, spin: 0 };
  function pose(c, t) {
    const d = t - c.t0;
    if (d < c.T) { const p = d / c.T, s = d / 1000; now.x = lerp(c.sx, c.hx, p); now.z = c.hz * p; now.y = c.sy - (G * s * s) / 2; now.tilt = c.tilt + c.turns * 3.1416 * (1 - p * 0.8); now.spin = c.spin + (1 - p) * (c.seed - 0.5) * 5; return now; }
    const e = d - c.T, p = clamp(e / (c.b1 + c.b2)), one = e < c.b1, q = one ? e / c.b1 : clamp((e - c.b1) / c.b2), h = (one ? c.h1 : c.h1 * 0.25) * 4 * q * (1 - q), v = eOut(p);
    now.x = lerp(c.hx, c.x, v); now.z = lerp(c.hz, c.z, v); now.y = lerp(c.hy, c.y, v) + h; now.tilt = c.tilt + c.turns * 3.1416 * 0.2 * (1 - v); now.spin = lerp(c.spin + (c.seed - 0.5), c.spin, v);
    const j = (t - LOCK - 40 - c.seed * 60) / (420 + c.seed * 220); // the lock kicks the whole heap up
    if (j > 0 && j < 1) { now.y += (0.12 + c.seed * 0.5) * 4 * j * (1 - j) * (0.4 + c.y * 3); now.tilt += Math.round(1 + c.seed * 2) * 3.1416 * j; now.x += c.x * 0.16 * Math.sin(3.1416 * j); }
    return now;
  }
  function draw(g, t) {
    const fly = eIO(seg(t, SPREAD + 120, 1150)), pan = rm.pan(fly), end = rm.pan(1), bx = pan.x - end.x, by = pan.y - end.y;
    const thump = t > LOCK + 60 ? Math.exp(-(t - LOCK - 60) / 110) * Math.sin((t - LOCK - 60) / 17) * 5 : 0;
    g.save(); g.translate(0, thump); g.save(); g.scale(1.03, 1.03); g.translate(-W * 0.015, -H * 0.015); rm.draw(g, fly); g.restore();
    const piled = coins.filter((c) => c.t0 !== undefined && t > c.at).length / Math.max(1, coins.length), wide = Math.cbrt((piled * count) / 230) * 0.72 * u;
    if (piled > 0 && t < SPREAD + 700) { g.globalAlpha = 0.62 * (1 - seg(t, SPREAD, 500)); g.save(); g.translate(cx + 8 + pan.x, cy + 7 + pan.y); g.scale(1, S * 1.15); const q = g.createRadialGradient(0, 0, wide * 0.3, 0, 0, wide * 1.25); q.addColorStop(0, 'rgba(52,22,4,.95)'); q.addColorStop(1, 'rgba(52,22,4,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, wide * 1.25, 0, 7); g.fill(); g.restore(); g.globalAlpha = 1; }
    GAMES.forEach((_, i) => magnet(g, i, t - BEAT[i], (BEAT[i + 1] ?? 7000) - BEAT[i], W, H, M, { size: tile, y: H * 0.31, say: POUR + 200 }));

    // the money
    const live = [];
    for (const c of coins) {
      const f = t - c.go - 260;
      if (c.slot && f > 0) { const p = clamp(f / 760), q = eIO(p); let x0, y0, r0, tl, sp; if (c.rain) { x0 = c.slot.x + bx; y0 = -30; r0 = cv.u; tl = 0; sp = 0; } else { x0 = X(c.x); y0 = Y(c.y, c.z) + pan.y; x0 += pan.x; r0 = rc * u; tl = c.tilt; sp = c.spin; }
        const x = lerp(x0, c.slot.x + bx, q), y = c.rain ? lerp(y0, c.slot.y + by, eIn(p)) : lerp(y0, c.slot.y + by, q) - Math.sin(3.1416 * p) * H * (0.1 + c.seed * 0.07);
        if (p >= 1 && c.extra) continue;
        live.push({ d: 50 + c.slot.row * 0.01, x, y, r: lerp(r0, cv.u, q), tilt: lerp(tl, 0, q) + (1 - q) * 3.1416 * 2, spin: sp * (1 - q), dull: c.rain ? 1 : eIO(seg(f, 330, 420)) }); continue; }
      if (c.rain || t < c.t0 || (c === mine && t > SPREAD)) continue;
      const o = pose(c, t); live.push({ d: o.z * C + o.y * S, x: X(o.x) + pan.x, y: Y(o.y, o.z) + pan.y, r: rc * u, tilt: o.tilt, spin: o.spin, dull: 0, still: t > c.at + 400, seed: c.seed, wx: o.x });
    }
    live.sort((a, b) => a.d - b.d);
    const band = lerp(-1.1, 1.1, seg(t, LOCK + 420, 700)), lit = t > LOCK + 420 && t < LOCK + 1120;
    for (const c of live) {
      if (c.still) drawCoin(g, c.x + 1.2, c.y + 3, c.r * 1.05, c.tilt, c.spin, 'shade', 0.4);
      if (c.dull < 1) drawCoin(g, c.x, c.y, c.r, c.tilt, c.spin, 0);
      if (c.dull > 0) drawCoin(g, c.x, c.y, c.r, c.tilt, c.spin, 1, c.dull);
      if (lit && c.still) { const a = 1 - Math.abs(c.wx - band) * 4; if (a > 0) drawCoin(g, c.x, c.y, c.r, c.tilt, c.spin, 2, a); }
    }
    if (t < SPREAD) { const on = live.filter((c) => c.still); if (on.length) for (let n = 0; n < 4; n++) { const beat = 520 + n * 90, w = Math.floor(t / beat + n * 0.37), p = (t / beat + n * 0.37) % 1, c = on[Math.floor((((w * 7919 + n * 104729) % 997) / 997) * on.length)]; glint(g, c.x - c.r * 0.35, c.y - c.r * 0.25, c.r * 1.15, Math.sin(3.1416 * p) * 0.95); } }
    if (lit) for (const c of live) if (c.seed > 0.86) glint(g, c.x, c.y, c.r * 1.7, clamp(1 - Math.abs(c.wx - band) * 3));

    // yours: up off the heap, turning, then down onto its column
    if (t > SPREAD) {
      const up = eOut(seg(t, SPREAD, 620)), dn = eIn(seg(t, MINE, 380)), hx = W / 2, hy = H * 0.335, big = Math.min(W * 0.14, H * 0.085), p = clamp((t - SPREAD) / (MINE + 380 - SPREAD));
      const x = lerp(lerp(X(mine.x) + pan.x, hx, up), cv.you.x, dn), y = lerp(lerp(Y(mine.y, mine.z) + pan.y, hy, up), cv.you.y, dn) + (dn === 0 ? Math.sin(t / 260) * 3 * up : 0), r = lerp(lerp(rc * u, big, up), cv.u * 1.12, dn);
      const tilt = eOut(p) * 3.1416 * 6 + mine.tilt * (1 - up);
      if (dn < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r * 2.4); q.addColorStop(0, `rgba(255,214,110,${0.5 * up})`); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); g.restore(); }
      const hit = t - MINE - 380, pulse = hit > 0 ? 1 + 0.5 * Math.exp(-hit / 160) : 1;
      if (hit > 0) { const a = seg(hit, 0, 520); if (a < 1) { g.strokeStyle = `rgba(255,214,90,${1 - a})`; g.lineWidth = 3 * (1 - a) + 0.5; g.beginPath(); g.arc(x, y, cv.u * (1 + eOut(a) * 5), 0, 7); g.stroke(); } }
      drawCoin(g, x, y, r * pulse, dn < 1 ? tilt : 0, dn < 1 ? 0.25 * Math.sin(t / 400) * (1 - dn) : 0, 0);
      if (dn >= 1) { glint(g, x - cv.u * 0.4, y - cv.u * 0.4, cv.u * 2.1, 0.55 + 0.45 * Math.sin(hit / 330)); }
      else glint(g, x - r * 0.45, y - r * 0.5, r * 0.8, up * (0.5 + 0.5 * Math.sin(t / 150)));
      standing(g, M, cv, hit, x, y, W, H);
      word(g, 'On our scale', W / 2, (rm.rail + H) / 2, W * 0.036, { a: seg(t, SPREAD + 1500, 300) });
    }
    g.restore();

    // the figure
    const v = M.add.reduce((a, b, i) => a + b * (lastAt[i] ? eIO(seg(t, first[i], Math.max(160, lastAt[i] - first[i]))) : 0), M.base);
    const hit = t - LOCK, busy = M.add.some((_, i) => t > first[i] && t < lastAt[i] + 80);
    const pop = hit < 0 ? 1 + (busy ? 0.025 * Math.sin(t / 34) : 0) : 1 + 0.32 * Math.exp(-hit / 150) * Math.cos(hit / 75);
    figure(g, W / 2, figY, px, v, seg(hit, 0, 120), pop * lerp(1, 0.9, fly), seg(hit, 380, 620));
    if (hit > 0 && hit < 900) for (let n = 0; n < 7; n++) { const a = n * 0.9 + 0.3, p = eOut(clamp(hit / 700)); glint(g, W / 2 + Math.cos(a) * px * (1.2 + p * 1.7), figY + Math.sin(a) * px * (0.3 + p * 0.6), px * 0.3, 1 - p); }
  }
  const cues = []; let prev = -99; for (const c of [...coins].filter((c) => c.at > 0).sort((a, b) => a.at - b.at)) if (c.at - prev > 32) { cues.push([c.at, clink]); prev = c.at; }
  cues.push([LOCK, () => { thud(0.35); win(); }]); for (let k = 0; k < 12; k++) cues.push([LOCK + 460 + k * 34, clink]);
  for (let k = 0; k < 22; k++) cues.push([SPREAD + 700 + k * 40, clink]); cues.push([MINE + 380, () => { thud(0.3); tone(1568, 0.9, 0.07, 'triangle'); }]);
  return { end: MINE + 1200, draw, cues };
});
