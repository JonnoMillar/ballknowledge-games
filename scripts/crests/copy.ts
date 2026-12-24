import sharp from 'sharp';

const SIDE = 192, EDGE = 5;

/**
 * Our copy of a crest: 192 pixels at most, webp. A crest that is all but black (Juventus) would vanish on the navy board, so it
 * gets a thin white edge, as a printed sticker has; on white it looks the same as ever.
 */
export async function copyOf(bytes: Buffer): Promise<Buffer> {
  const small = await sharp(bytes).resize(SIDE, SIDE, { fit: 'inside', withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = small.info, px = small.data;
  let solid = 0, light = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3]! > 128) { solid++; if (px[i]! * 0.2126 + px[i + 1]! * 0.7152 + px[i + 2]! * 0.0722 > 70) light++; }
  const raw = { raw: { width: w, height: h, channels: 4 as const } };
  if (!solid || light / solid >= 0.06) return sharp(px, raw).webp({ quality: 88, effort: 6 }).toBuffer();

  const W = w + EDGE * 2, H = h + EDGE * 2, out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let edge = 0; // how solidly the crest, grown by EDGE pixels all round, covers this one
    for (let dy = -EDGE; dy <= EDGE; dy++) for (let dx = -EDGE; dx <= EDGE; dx++) {
      const sx = x - EDGE + dx, sy = y - EDGE + dy;
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
      const near = Math.min(1, Math.max(0, EDGE + 0.5 - Math.hypot(dx, dy)));
      if (near) edge = Math.max(edge, near * px[(sy * w + sx) * 4 + 3]!);
    }
    const o = (y * W + x) * 4; out[o] = out[o + 1] = out[o + 2] = 255; out[o + 3] = Math.round(edge);
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).composite([{ input: px, ...raw, left: EDGE, top: EDGE }]).webp({ quality: 88, effort: 6 }).toBuffer();
}

/** Whether a crest sits on a solid box rather than on nothing: its four corners are painted in. */
export async function isBoxed(bytes: Buffer): Promise<boolean> {
  const { data, info: { width: w, height: h } } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].every(([x, y]) => data[(y! * w + x!) * 4 + 3]! > 200);
}
