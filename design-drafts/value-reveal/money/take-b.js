/* Take B, "The case": every game slams bundles into its own corner of an open case. It shuts on the total, rattles, then bursts, and its coins rain onto the board as the curve. */
const PITCH = (33 * Math.PI) / 180, S = Math.sin(PITCH), C = Math.cos(PITCH), G = 15; // the case art's own camera
const RIM = 0.44, BEAT = [620, 1720, 2720, 3660, 4560, 5420], DROP = 330, SHUT = 6820, LOCK = 7220, RATTLE = 8000, BURST = 9000, MINE = 11650;

run(['coins', 'tray', 'front', 'lid', 'bundle', 'note', ...PLATES], ({ W, H }, M) => {
  const R = rng(911 + M.r), rm = room(W, H), u = Math.min(W * 0.86, H * 0.56) / 2.1, ox = W / 2, oy = rm.desk + Math.min(26, H * 0.04) - 0.62 * S * u;
  const X = (x) => ox + x * u, Y = (y, z) => oy - y * u * C + z * u * S, rc = 0.082;
  const tile = Math.min(W * 0.33, H * 0.19), figY = H * 0.115, px = Math.min(W * 0.17, H * 0.1), magY = H * 0.29;

  // ---- what each game pays: bundles in its corner, then loose coins on top, and over the side when it is a lot
  const items = [], layers = M.add.map((a) => (a > 0 ? clamp(Math.round(1.1 * Math.sqrt(a)), 1, 4) : 0));
  M.add.forEach((a, k) => {
    const c = k % 3, r = k < 3 ? 0 : 1, x = (c - 1) * 0.61, z = (r - 0.5) * 0.52, n = layers[k], gap = clamp(420 / Math.max(1, n), 90, 170);
    for (let i = 0; i < n; i++) items.push({ kind: 'note', k, x: x + (R() - 0.5) * 0.03, y: i * 0.13, z: z + (R() - 0.5) * 0.02, pose: Math.floor(R() * 4), t0: BEAT[k] + DROP + i * gap, seed: R() });
    const coins = clamp(Math.round(a * 1.3), a > 0 ? 1 : 0, 46), from = BEAT[k] + DROP + n * gap - 40, over = Math.max(0, coins - 18);
    for (let i = 0; i < coins; i++) {
      const spill = i < over && r === 1, q = Math.sqrt(R()) * 0.23, b = R() * 6.283;
      const wob = 0.3, nx = (R() - 0.5) * wob, nz = (R() - 0.5) * wob, l = Math.hypot(nx, 1, nz), up = (C - nz * S) / l, to = (S + nz * C) / l;
      items.push({ kind: 'coin', k, x: spill ? x * 1.25 + (R() - 0.5) * 0.7 : x + Math.cos(b) * q * 1.1, y: spill ? 0.01 : n * 0.13 + 0.012 + Math.floor(i / 9) * 0.032, z: spill ? 0.74 + R() * 0.1 : z + Math.sin(b) * q, spill, tilt: Math.acos(clamp(to, -1, 1)), spin: Math.atan2(nx / l, up), turns: 2 + Math.floor(R() * 3), t0: from + (i / Math.max(1, coins)) * clamp(coins * 16, 60, 420), seed: R() });
    }
  });
  for (let i = 0; i < 3; i++) items.push({ kind: 'coin', k: -1, x: (i - 1) * 0.2, y: 0.05, z: -0.3 + 0.08 * (i % 2), tilt: Math.PI / 2 - PITCH, spin: 0, turns: 0, t0: -9999, seed: R() });
  for (const o of items) { o.high = 1.75 - o.y; o.T = o.t0 < 0 ? 1 : Math.sqrt((2 * o.high) / G) * 1000; o.at = o.t0 + o.T; }
  items.sort((a, b) => a.z - b.z || a.y - b.y || a.t0 - b.t0);
  const paid = items.filter((o) => o.k >= 0), first = M.add.map((_, k) => Math.min(...paid.filter((o) => o.k === k).map((o) => o.at), 1e9)), lastAt = M.add.map((_, k) => Math.max(...paid.filter((o) => o.k === k).map((o) => o.at), 0));
  const slams = paid.filter((o) => o.kind === 'note').map((o) => o.at);

  // ---- the burst: a coin for every place on the curve, notes fluttering out with them
  const cv = curve(M, W, rm.floor, 0.88, H * 0.4), rain = cv.others.map((slot) => ({ slot, seed: R(), x0: (R() - 0.5) * 1.5, go: BURST + 60 + slot.row * 58 + R() * 210, turns: 2 + Math.floor(R() * 3) }));
  const paper = Array.from({ length: clamp(Math.round(M.total / 2.4), 5, 46) }, () => ({ x: (R() - 0.5) * 1.4, vx: (R() - 0.5) * W * 1.1, vy: H * (0.75 + R() * 0.75), go: BURST + 20 + R() * 320, spin: R() * 6.3, w: 2 + R() * 3, f: R() * 16, s: 0.8 + R() * 0.45 }));

  const LW = 600, LH = 800, TW = 720, TH = 960, BOXW = 2.4, LOW = 0.98;
  const plate = (g, im, sx, sy, sw, sh) => g.drawImage(im, sx, sy, sw, sh, ox - 1.2 * u, oy + LOW * u - ((BOXW * sh) / sw) * u, BOXW * u, ((BOXW * sh) / sw) * u);
  /** The lid's angle, 1 open and 0 shut. */
  const open = (t) => (t < SHUT ? eBack(seg(t, 90, 430)) : t < BURST ? 1 - eIn(seg(t, SHUT, LOCK - SHUT)) : eOut(seg(t, BURST, 190)));
  function draw(g, t) {
    const fly = eIO(seg(t, BURST + 240, 1150)), pan = rm.pan(fly), end = rm.pan(1), bx = pan.x - end.x, by = pan.y - end.y;
    let kick = 0; for (const s of slams) if (t > s) kick += Math.exp(-(t - s) / 60) * Math.sin((t - s) / 13) * 3.2;
    const lock = t - LOCK, burst = t - BURST; if (lock > 0) kick += Math.exp(-lock / 110) * Math.sin(lock / 16) * 8; if (burst > 0) kick += Math.exp(-burst / 140) * Math.sin(burst / 17) * 9;
    g.save(); g.translate(0, clamp(kick, -9, 9)); g.save(); g.scale(1.05, 1.05); g.translate(-W * 0.024, -H * 0.024); rm.draw(g, fly); g.restore();

    // ---- the case
    if (fly < 1) {
      const hum = t > RATTLE && t < BURST ? seg(t, RATTLE, BURST - RATTLE) : 0, jig = hum * 5, hop = lock > 0 && lock < 340 ? Math.sin((lock / 340) * 3.1416) * 13 : 0;
      g.save(); g.translate(pan.x + Math.sin(t / 11) * jig, pan.y - hop - Math.abs(Math.sin(t / 47)) * jig);
      g.save(); g.translate(ox + 6, oy + 0.56 * S * u + 6 + hop); g.scale(1, 0.16); const sh = g.createRadialGradient(0, 0, u * 0.6, 0, 0, u * 1.25); sh.addColorStop(0, 'rgba(45,18,4,.75)'); sh.addColorStop(1, 'rgba(45,18,4,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, u * 1.25, 0, 7); g.fill(); g.restore();
      const o = open(t), f = clamp(Math.round((1 - o) * 17), 0, 17), lid = () => plate(g, art.lid, (f % 6) * LW, Math.floor(f / 6) * LH, LW, LH), behind = f < 7;
      if (behind) lid();
      plate(g, art.tray, 0, 0, TW, TH);
      const put = (it) => {
        const d = t - it.t0; if (d < 0) return;
        const e = d - it.T, p = clamp(d / it.T), sec = Math.min(d, it.T) / 1000, side = it.k % 2 ? 1 : -1;
        const b = it.kind === 'coin' ? (e > 0 && e < 260 ? Math.sin((e / 260) * 3.1416) * 0.13 * (0.5 + it.seed) : 0) : 0, y = p < 1 ? it.y + it.high - (G * sec * sec) / 2 : it.y + b, x = it.t0 < 0 ? it.x : lerp((side * W * 0.24) / u, it.x, eOut(p));
        const sx = X(x), sy = Y(y, it.z);
        if (it.kind === 'note') { const s = (u * 0.72), sq = e > 0 ? 1 - 0.16 * Math.exp(-e / 45) * Math.cos(e / 26) : 1; g.save(); g.translate(sx, sy); if (p < 1) g.rotate((1 - p) * side * 0.7); g.scale(1 + (1 - sq) * 0.5, sq); g.drawImage(art.bundle, it.pose * 300, 0, 300, 300, -s / 2, -s / 2 - 0.05 * u, s, s); g.restore(); if (e > 0 && e < 200) { g.globalAlpha = 0.5 * (1 - e / 200); g.strokeStyle = '#FFF6DC'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, u * (0.3 + e / 900), u * (0.16 + e / 1800), 0, 0, 7); g.stroke(); g.globalAlpha = 1; } }
        else { if (e > 0) drawCoin(g, sx + 1, sy + 2.5, rc * u * 1.05, it.tilt, it.spin, 'shade', 0.4); drawCoin(g, sx, sy, rc * u, it.tilt + it.turns * 3.1416 * (1 - p), it.spin + (1 - p) * 2, 0); }
      };
      if (f < 16 && burst < 60) for (const it of items) if (!it.spill) put(it);
      if (burst > 0) { const a = 1 - seg(burst, 200, 700); g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(ox, Y(RIM, 0), 0, ox, Y(RIM, 0), u * 1.5); q.addColorStop(0, `rgba(255,226,130,${a})`); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); }
      plate(g, art.front, 0, 0, TW, TH);
      if (!behind) lid();
      for (const it of items) if (it.spill) put(it);
      // light pushing at the seam before it goes
      if (hum > 0) { const y0 = Y(RIM + 0.01, 0.63); g.save(); const a = hum * (0.75 + 0.25 * Math.sin(t / 23)); g.fillStyle = `rgba(255,226,120,${a})`; g.fillRect(X(-0.93), y0 - 2.2 * hum, 1.86 * u, 1 + 3.4 * hum); for (let n = 0; n < 9; n++) { const x = X(-0.86 + n * 0.215), l = u * (0.25 + 0.55 * hum) * (0.7 + 0.3 * Math.sin(t / 60 + n * 1.9)), dx = (n - 4) * 0.13; for (const d of [-1, 1]) { const q = g.createLinearGradient(x, y0, x + dx * l, y0 + d * l); q.addColorStop(0, `rgba(255,200,60,${0.85 * a})`); q.addColorStop(1, 'rgba(255,190,50,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 3, y0); g.lineTo(x + 3, y0); g.lineTo(x + dx * l + 13, y0 + d * l); g.lineTo(x + dx * l - 13, y0 + d * l); g.fill(); } } g.restore(); }
      if (lock > 0 && lock < 600) for (const s of [-0.55, 0.55]) glint(g, X(s), Y(RIM - 0.02, 0.66), u * 0.26, 1 - lock / 600);
      if (t < SHUT) { const on = items.filter((it) => it.kind === 'coin' && t > it.at + 200); if (on.length) for (let n = 0; n < 3; n++) { const beat = 560 + n * 90, w = Math.floor(t / beat + n * 0.37), p = (t / beat + n * 0.37) % 1, c = on[Math.floor((((w * 7919 + n * 104729) % 997) / 997) * on.length)]; glint(g, X(c.x) - 3, Y(c.y, c.z) - 3, rc * u * 1.3, Math.sin(3.1416 * p) * 0.9); } }
      g.restore();
    }
    GAMES.forEach((_, i) => magnet(g, i, t - BEAT[i], (BEAT[i + 1] ?? 6420) - BEAT[i], W, H, M, { size: tile, y: magY, tipAt: 230, say: DROP + 260 }));

    // ---- out of the case, onto the board
    const mouth = Y(RIM, 0) + pan.y;
    for (const c of rain) { const f = t - c.go; if (f < 0) continue; const p = clamp(f / 1150), q = eIO(p), x = lerp(X(c.x0) + pan.x, c.slot.x + bx, q), y = lerp(mouth, c.slot.y + by, eIn(p)) - Math.sin(3.1416 * Math.min(1, p * 1.02)) * H * (0.5 + c.seed * 0.22), dull = eIO(seg(p, 0.5, 0.32)), r = lerp(rc * u * 1.05, cv.u, q), tl = (1 - eOut(p)) * c.turns * 6.283, sp = (1 - p) * (c.seed - 0.5) * 4; if (dull < 1) drawCoin(g, x, y, r, tl, sp, 0); if (dull > 0) drawCoin(g, x, y, r, tl, sp, 1, dull); }
    for (const n of paper) { const s = (t - n.go) / 1000; if (s < 0 || s > 3) continue; const drag = 1 - Math.exp(-s * 2.2), x = X(n.x) + pan.x * 0.6 + n.vx * drag * 0.5 + Math.sin(s * n.w + n.spin) * 16, y = mouth - n.vy * drag * 0.95 + s * s * H * 0.17 + s * H * 0.06, z = u * 0.72 * n.s; if (y > H + 60) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(s * n.w * 0.7 + n.spin) * 0.7); g.drawImage(art.note, (Math.floor(n.f + s * (9 + n.w * 2)) % 16) * 200, 0, 200, 200, -z / 2, -z / 2, z, z); g.restore(); }

    if (burst > 0) {
      const up = eOut(seg(burst, 40, 700)), dn = eIn(seg(t, MINE, 380)), hx = W / 2, hy = H * 0.335, big = Math.min(W * 0.14, H * 0.085), p = clamp(burst / (MINE + 380 - BURST));
      const x = lerp(lerp(ox + pan.x * (1 - up), hx, up), cv.you.x, dn), y = lerp(lerp(mouth, hy, up), cv.you.y, dn) + (dn === 0 ? Math.sin(t / 260) * 3 * up : 0), r = lerp(lerp(rc * u, big, up), cv.u * 1.12, dn), tilt = eOut(p) * 3.1416 * 6;
      if (dn < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r * 2.4); q.addColorStop(0, `rgba(255,214,110,${0.5 * up})`); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); g.restore(); }
      const hit = t - MINE - 380, pulse = hit > 0 ? 1 + 0.5 * Math.exp(-hit / 160) : 1;
      if (hit > 0) { const a = seg(hit, 0, 520); if (a < 1) { g.strokeStyle = `rgba(255,214,90,${1 - a})`; g.lineWidth = 3 * (1 - a) + 0.5; g.beginPath(); g.arc(x, y, cv.u * (1 + eOut(a) * 5), 0, 7); g.stroke(); } }
      drawCoin(g, x, y, r * pulse, dn < 1 ? tilt : 0, dn < 1 ? 0.25 * Math.sin(t / 400) * (1 - dn) : 0, 0);
      glint(g, x - r * 0.45, y - r * 0.5, dn < 1 ? r * 0.8 : cv.u * 2.1, dn < 1 ? up * (0.5 + 0.5 * Math.sin(t / 150)) : 0.55 + 0.45 * Math.sin(hit / 330));
      standing(g, M, cv, hit, x, y, W, H);
      word(g, 'On our scale', W / 2, (rm.rail + H) / 2, W * 0.036, { a: seg(t, BURST + 1700, 300) });
    }
    g.restore();

    const v = M.add.reduce((a, b, i) => a + b * (lastAt[i] ? eIO(seg(t, first[i] - 40, Math.max(180, lastAt[i] - first[i]))) : 0), M.base);
    const busy = M.add.some((_, i) => t > first[i] && t < lastAt[i] + 80), pop = lock < 0 ? 1 + (busy ? 0.025 * Math.sin(t / 34) : 0) : 1 + 0.36 * Math.exp(-lock / 150) * Math.cos(lock / 75);
    figure(g, W / 2, figY, px, v, seg(lock, 0, 90), pop * lerp(1, 0.9, fly), seg(lock, 300, 600));
    if (lock > 0 && lock < 900) for (let n = 0; n < 7; n++) { const a = n * 0.9 + 0.3, p = eOut(clamp(lock / 700)); glint(g, W / 2 + Math.cos(a) * px * (1.2 + p * 1.7), figY + Math.sin(a) * px * (0.3 + p * 0.6), px * 0.3, 1 - p); }
  }
  const cues = slams.map((s) => [s, () => thud(0.22)]); let prev = -99; for (const o of items.filter((o) => o.kind === 'coin' && o.at > 0).sort((a, b) => a.at - b.at)) if (o.at - prev > 32) { cues.push([o.at, clink]); prev = o.at; }
  cues.push([LOCK, () => { thud(0.45); win(); }]); for (let k = 0; k < 14; k++) cues.push([RATTLE + 120 + k * 60, () => thud(0.05 + k * 0.008)]); cues.push([BURST, () => thud(0.5)]);
  for (let k = 0; k < 28; k++) cues.push([BURST + 900 + k * 42, clink]); cues.push([MINE + 380, () => { thud(0.3); tone(1568, 0.9, 0.07, 'triangle'); }]);
  return { end: MINE + 1200, draw, cues };
});
