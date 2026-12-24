/* Where everything sits on the two generated rooms. Fractions of the whole image: x and w of its width, y and h of its height.
   SEEDS from the approved layout, not measured on any art. Load the final art in place.html, drag, copy, paste back here.
   Boxes are [x, y, w, h] from the top left; mags, neck, streak and labels are [x, y] centres. mag and next are diameters over the image width.
   band = top of the board frame to the bottom of the shelf edge: this must never be cropped. core = the same, left to right. */
const ROOMS = {
  phone: {
    art: [9, 16],
    board: [0.1142, 0.1836, 0.7715, 0.3794],
    goal: [0.3633, 0.196, 0.2733, 0.0546],
    clock: [0.1495, 0.2332, 0.1609, 0.0273],
    shirt: [0.7447, 0.5829, 0.1675, 0.1166],
    bob: [0.1098, 0.5866, 0.0882, 0.1128],
    record: [0.2685, 0.6151, 0.1256, 0.0843],
    archive: [0.4361, 0.6139, 0.2447, 0.0856],
    mags: [[0.3534, 0.5156], [0.6466, 0.4754], [0.3769, 0.4352], [0.651, 0.395], [0.3607, 0.3548], [0.6202, 0.3145]],
    mag: 0.097,
    next: 0.1234,
    neck: [0.1539, 0.6362],
    streak: [0.3237, 0.6647],
    labels: {record: [0.3281, 0.7199], archive: [0.5551, 0.7199], shirt: [0.824, 0.7199]},
    band: [0.17, 0.7342],
    core: [0.07, 0.93],
  },
  laptop: {
    art: [16, 9],
    board: [0.2741, 0.1383, 0.4518, 0.4493],
    goal: [0.4495, 0.153, 0.1011, 0.0679],
    clock: [0.3004, 0.2126, 0.0686, 0.0358],
    shirt: [0.8742, 0.131, 0.1083, 0.2402],
    bob: [0.0433, 0.4978, 0.0578, 0.2411],
    record: [0.4778, 0.6491, 0.0495, 0.0954],
    archive: [0.869, 0.605, 0.1228, 0.1394],
    window: [0.0083, 0.1347, 0.1166, 0.2696],
    mags: [[0.3961, 0.5247], [0.5452, 0.5292], [0.6536, 0.4169], [0.509, 0.3899], [0.3509, 0.4169], [0.4367, 0.2866]],
    mag: 0.0382,
    next: 0.0485,
    neck: [0.0712, 0.6133],
    streak: [0.499, 0.7077],
    labels: {record: [0.499, 0.7453], archive: [0.9278, 0.7453], shirt: [0.9283, 0.4033]},
    band: [0.12, 0.76],
    core: [0.01, 0.99],
  },
};

/* Fit one room to a screen. The band sits on the footer; spare wall and cabinet are what gets cropped.
   mode 'room': board and shelf both whole. mode 'board' (phone only): the band is too tall for this screen, so the footer
   rises to cover the whole shelf. Never half a shelf; its links are all in Menu.
   gap: px of screen the art fails to cover [sides, bottom]. Both should be 0. */
function fit(key, W, H) {
  const m = ROOMS[key], R = m.art[1] / m.art[0], phone = key === 'phone', tight = H < (phone ? 600 : 760);
  const head = tight ? 48 : 56, base = phone ? (tight ? 104 : 144) : tight ? 96 : 122, area = H - head - base;
  const max = W / (m.core[1] - m.core[0]), size = (end) => Math.min(area / ((end - m.band[0]) * R), max);
  let mode = 'room', end = m.band[1], s = size(end);
  if (phone && s < W) { mode = 'board'; end = m.board[1] + m.board[3] + .012; s = size(end); }
  const h = s * R, spare = area - (end - m.band[0]) * h;
  let foot = base + Math.min(spare * .35, 44), y = H - foot - end * h;
  if (y > head) { foot += y - head; y = head; } /* never bare above the art: slide it up, the footer takes the rest */
  const x = s < W ? (W - s) / 2 : Math.min(0, Math.max(W - s, W / 2 - ((m.core[0] + m.core[1]) / 2) * s));
  return { x, y, w: s, h, head, foot, mode, tight, gap: [Math.max(0, W - s), Math.max(0, H - y - h)], mag: m.mag * s, next: m.next * s };
}
