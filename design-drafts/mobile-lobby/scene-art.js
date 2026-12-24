/* The room's objects for scene.html, drawn in code with one light: high, from the left.
   Everything here is layout-true; the bobblehead and the blank shirt are stand-ins until the generated ones exist. */
const INK = '#1B2230', CREAM = '#FBF6EA';
const at = (x, y, s, g, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${g}</g>`;
let uid = 0;

/* Shared gradients and grain. One hidden SVG serves every frame on the page. */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="oakH" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0035 .16" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .14  0 0 0 0 .03  1.9 0 0 0 -.72"/><feComposite in2="SourceGraphic" operator="in"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="oakV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".16 .0035" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .14  0 0 0 0 .03  1.9 0 0 0 -.72"/><feComposite in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
<filter id="plaster" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="5" seed="11" result="n"/><feDiffuseLighting in="n" surfaceScale="1.5" diffuseConstant="1.06" lighting-color="#fff"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="cloth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 0 0 0 -.18"/><feComposite in2="SourceGraphic" operator="in"/></filter>
${[1, 2, 3, 5, 8, 14].map((b) => `<filter id="b${b}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}
<radialGradient id="wall" cx=".2" cy="0" r="1.15"><stop offset="0" stop-color="#FFF1D6"/><stop offset=".45" stop-color="#F0D7AC"/><stop offset="1" stop-color="#D0A870"/></radialGradient>
<linearGradient id="oakTop" x2="0" y2="1"><stop offset="0" stop-color="#EDBB7C"/><stop offset=".5" stop-color="#D69A58"/><stop offset="1" stop-color="#B97A3C"/></linearGradient>
<linearGradient id="oakBot" x2="0" y2="1"><stop offset="0" stop-color="#C98A4A"/><stop offset="1" stop-color="#96602C"/></linearGradient>
<linearGradient id="oakLeft"><stop offset="0" stop-color="#E6B071"/><stop offset="1" stop-color="#BC7E40"/></linearGradient>
<linearGradient id="oakRight"><stop offset="0" stop-color="#C58646"/><stop offset="1" stop-color="#945D2A"/></linearGradient>
<linearGradient id="shelfTop" x2="0" y2="1"><stop offset="0" stop-color="#B5793F"/><stop offset="1" stop-color="#EBBB80"/></linearGradient>
<linearGradient id="shelfEdge" x2="0" y2="1"><stop offset="0" stop-color="#E0A763"/><stop offset=".12" stop-color="#CB8B49"/><stop offset="1" stop-color="#9C652F"/></linearGradient>
<linearGradient id="front" x2="0" y2="1"><stop offset="0" stop-color="#141A26"/><stop offset=".25" stop-color="#222B3C"/><stop offset="1" stop-color="#1A212F"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#354663"/><stop offset=".45" stop-color="#283650"/><stop offset="1" stop-color="#1D2739"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2=".75"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".3" stop-color="#fff" stop-opacity=".03"/><stop offset=".42" stop-color="#fff" stop-opacity=".07"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="post" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfc8b8"/></linearGradient>
<linearGradient id="inT" x2="0" y2="1"><stop offset="0" stop-color="#05080e" stop-opacity=".62"/><stop offset="1" stop-color="#05080e" stop-opacity="0"/></linearGradient>
<linearGradient id="inL"><stop offset="0" stop-color="#05080e" stop-opacity=".5"/><stop offset="1" stop-color="#05080e" stop-opacity="0"/></linearGradient>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#6DB7E4"/><stop offset=".7" stop-color="#CDE9F3"/><stop offset="1" stop-color="#F6EFD9"/></linearGradient>
<linearGradient id="tree1" x2="0" y2="1"><stop offset="0" stop-color="#8DBB79"/><stop offset="1" stop-color="#5B9160"/></linearGradient>
<linearGradient id="tree2" x2="0" y2="1"><stop offset="0" stop-color="#6BA45A"/><stop offset="1" stop-color="#28603C"/></linearGradient>
<linearGradient id="bInk"><stop offset="0" stop-color="#1c273b"/><stop offset=".22" stop-color="#4a5d80"/><stop offset=".6" stop-color="#2d3d5a"/><stop offset="1" stop-color="#141c2b"/></linearGradient>
<linearGradient id="bCream"><stop offset="0" stop-color="#cfc3a7"/><stop offset=".22" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f1e8d3"/><stop offset="1" stop-color="#b9ab8b"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfcff"/><stop offset=".5" stop-color="#98a2b3"/><stop offset="1" stop-color="#4c5668"/></linearGradient>
<linearGradient id="page" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffef9"/><stop offset="1" stop-color="#e9dfc8"/></linearGradient>
<radialGradient id="case" cx=".32" cy=".12" r="1.05"><stop offset="0" stop-color="#78869f"/><stop offset=".35" stop-color="#424e64"/><stop offset="1" stop-color="#171d29"/></radialGradient>
<linearGradient id="btn" x2="0" y2="1"><stop offset="0" stop-color="#a7b2c5"/><stop offset="1" stop-color="#3a4458"/></linearGradient>
<linearGradient id="lcd" x2="0" y2="1"><stop offset="0" stop-color="#a9b996"/><stop offset=".25" stop-color="#cddabb"/><stop offset="1" stop-color="#dfe9cf"/></linearGradient>
<radialGradient id="clay" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#f4dcc0"/><stop offset=".45" stop-color="#d9b48c"/><stop offset="1" stop-color="#94683f"/></radialGradient>
<radialGradient id="red" cx=".32" cy=".2" r=".95"><stop offset="0" stop-color="#f0525a"/><stop offset=".5" stop-color="#c61f2c"/><stop offset="1" stop-color="#7a0e19"/></radialGradient>
<linearGradient id="gloss"><stop offset="0" stop-color="#0c1018"/><stop offset=".24" stop-color="#5d6b84"/><stop offset=".42" stop-color="#1f2838"/><stop offset="1" stop-color="#080b11"/></linearGradient>
<linearGradient id="hang"><stop offset="0" stop-color="#e2ab6b"/><stop offset="1" stop-color="#8c5826"/></linearGradient>
<linearGradient id="ao" x2="0" y2="1"><stop offset="0" stop-color="#5b3510" stop-opacity="0"/><stop offset="1" stop-color="#5b3510" stop-opacity=".42"/></linearGradient>
</defs></svg>`;

/* ---------- the shirt: one blank, one data row ---------- */
const BODY = 'M72 34Q100 50 128 34L160 47Q156 74 155 106V238Q100 248 45 238V106Q44 74 40 47Z';
const SLV_L = 'M40 47Q20 70 3 104Q17 117 35 124L45 104Q44 74 40 47Z', SLV_R = 'M160 47Q180 70 197 104Q183 117 165 124L155 104Q156 74 160 47Z';
const KITS = [
  { player: 'Messi', club: 'Barcelona', season: '2014-15', name: 'MESSI', no: 10, pattern: 'stripes', a: '#1E2A5E', b: '#B3132F', sleeve: '#1E2A5E', trim: '#1E2A5E', text: '#F3C63A' },
  { player: 'Saka', club: 'Arsenal', season: '2022-23', name: 'SAKA', no: 7, pattern: 'plain', a: '#D4121E', b: '#fff', sleeve: '#F7F5F0', trim: '#D4121E', collar: '#F7F5F0', text: '#FFFFFF' },
  { player: 'Kyogo', club: 'Celtic', season: '2022-23', name: 'KYOGO', no: 8, pattern: 'hoops', a: '#F7F7F3', b: '#0C7A45', sleeve: 'hoops', trim: '#F7F7F3', text: '#17191C', edge: '#FFFFFF' },
];
function shirt(k) {
  const id = 'sh' + uid++, T = [0, 1, 2, 3, 4, 5, 6];
  const vert = T.map((n) => (n % 2 ? `<path d="M${36 + n * 18.3} 20h18.3v240h-18.3z" fill="${k.b}"/>` : '')).join('');
  const hoop = [0, 1, 2, 3, 4].map((n) => `<path d="M0 ${40 + n * 43}q100 10 200 0v21q-100 10-200 0z" fill="${k.b}"/>`).join('');
  const body = k.pattern === 'stripes' ? vert : k.pattern === 'hoops' ? hoop : '';
  const slv = (m) => { const base = k.sleeve[0] === '#' ? k.sleeve : k.a; let g = `<path d="${m ? SLV_R : SLV_L}" fill="${base}"/>`;
    const X = (x) => (m ? 200 - x : x);
    if (k.sleeve === 'stripes') g += [[52, 40, 40, 112], [34, 40, 16, 118]].map(([a, b, c, d]) => `<path d="M${X(a)} ${b}L${X(c)} ${d + 14}" stroke="${k.b}" stroke-width="14"/>`).join('');
    if (k.sleeve === 'hoops') g += [[14, 74, 54, 94], [28, 44, 62, 62]].map(([a, b, c, d]) => `<path d="M${X(a)} ${b}L${X(c)} ${d}" stroke="${k.b}" stroke-width="13"/>`).join('');
    return `<g clip-path="url(#${id}${m ? 'r' : 'l'})">${g}<path d="M${X(1)} 102L${X(36)} 123" stroke="${k.trim}" stroke-width="9"/></g>`; };
  return `<defs><clipPath id="${id}"><path d="${BODY}"/></clipPath><clipPath id="${id}l"><path d="${SLV_L}"/></clipPath><clipPath id="${id}r"><path d="${SLV_R}"/></clipPath><clipPath id="${id}a"><path d="${BODY}"/><path d="${SLV_L}"/><path d="${SLV_R}"/></clipPath></defs>
  <g transform="translate(9 13)" filter="url(#b5)" opacity=".42" fill="#5b3510"><path d="${BODY}"/><path d="${SLV_L}"/><path d="${SLV_R}"/></g>
  <path d="M100 26V12Q100 2 107 3Q113 5 110 11" fill="none" stroke="#4c5668" stroke-width="4.4" stroke-linecap="round"/><path d="M100 26V12Q100 2 107 3Q113 5 110 11" fill="none" stroke="#dfe5ee" stroke-width="1.6" stroke-linecap="round"/><path d="M48 50Q74 24 100 25Q126 24 152 50" fill="none" stroke="url(#hang)" stroke-width="8" stroke-linecap="round"/>
  <path d="M72 34Q100 22 128 34Q100 50 72 34Z" fill="#000" opacity=".5"/><path d="M72 34Q100 22 128 34Q100 50 72 34Z" fill="${k.trim}" opacity=".55"/>
  ${slv(0)}${slv(1)}<g clip-path="url(#${id})"><rect width="200" height="260" fill="${k.a}"/>${body}
  <text x="100" y="${k.pattern === 'hoops' ? 83 : 87}" text-anchor="middle" font-family="Onest" font-weight="800" font-size="${k.name.length > 5 ? 21 : 24}" letter-spacing="1" fill="${k.text}" ${k.edge ? `stroke="${k.edge}" stroke-width="3" paint-order="stroke" stroke-linejoin="round"` : ''}>${k.name}</text><text x="100" y="170" text-anchor="middle" font-family="Valley Sans" font-weight="900" font-size="${k.no > 9 ? 66 : 80}" fill="${k.text}" ${k.edge ? `stroke="${k.edge}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"` : ''}>${k.no}</text></g>
  <g clip-path="url(#${id})"><path d="M66 30Q100 52 134 30" fill="none" stroke="${k.collar || k.trim}" stroke-width="14"/></g>
  <g clip-path="url(#${id}a)"><g filter="url(#b5)" fill="none" stroke-linecap="round" style="mix-blend-mode:multiply"><path d="M160 60Q150 150 158 240" stroke="#1b1b33" stroke-width="22" opacity=".5"/><path d="M46 108Q74 122 70 160" stroke="#1b1b33" stroke-width="9" opacity=".42"/><path d="M154 108Q128 128 134 176Q140 210 136 240" stroke="#1b1b33" stroke-width="10" opacity=".45"/><path d="M66 240Q74 190 62 150M116 244Q108 205 118 182" stroke="#1b1b33" stroke-width="8" opacity=".36"/><path d="M44 50Q40 80 44 108M156 50Q160 80 156 108" stroke="#1b1b33" stroke-width="6" opacity=".55"/><path d="M190 90Q178 112 166 124" stroke="#1b1b33" stroke-width="16" opacity=".4"/><path d="M44 243H156" stroke="#1b1b33" stroke-width="6" opacity=".4"/></g>
  <g filter="url(#b5)" fill="none" stroke="#fff" stroke-linecap="round"><path d="M56 60Q50 110 54 230" stroke-width="10" opacity=".34"/><path d="M92 236Q98 200 88 176M126 238Q130 210 124 196" stroke-width="7" opacity=".26"/><path d="M34 58Q20 78 12 98" stroke-width="10" opacity=".36"/><path d="M58 42Q70 50 84 52" stroke-width="7" opacity=".4"/></g><rect width="200" height="260" filter="url(#cloth)" opacity=".13"/></g>`;
}

/* ---------- bobblehead stand-in: plain clay, real spring ---------- */
const BOB = `<ellipse cx="72" cy="222" rx="58" ry="10" fill="#3a1f06" opacity=".55" filter="url(#b5)"/>
<path d="M14 208v13q0 9 46 9t46-9v-13z" fill="url(#gloss)"/><ellipse cx="60" cy="208" rx="46" ry="9.5" fill="#2b364a"/><path d="M18 206q10-7 42-7" fill="none" stroke="#8b9ab4" stroke-width="1.5"/>
<g stroke-linecap="round"><path d="M47 172v28M73 172v28" stroke="#b48457" stroke-width="13"/><path d="M47 184v15M73 184v15" stroke="#b01a27" stroke-width="13.5"/></g><ellipse cx="43" cy="204" rx="11" ry="6" fill="#12161f"/><ellipse cx="77" cy="204" rx="11" ry="6" fill="#0b0e14"/>
<path d="M37 150h46l3 27q-12 5-24 1l-2-8-2 8q-12 4-24-1z" fill="#8f1420"/>
<path d="M35 121q-15 12-17 25l15 9" fill="none" stroke="#c79a6e" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M85 121q15 12 17 25l-15 9" fill="none" stroke="#94683f" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M44 108h32q13 3 19 19q-6 8-14 9v20q-21 7-42 0v-20q-8-1-14-9q6-16 19-19z" fill="url(#red)"/>
<path d="M54 98l12 3-12 3 12 3-12 3" fill="none" stroke="#5a6579" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 98l12 3-12 3 12 3-12 3" fill="none" stroke="#e6ebf3" stroke-width="1.3" stroke-linecap="round"/>
<g class="bob"><ellipse cx="17" cy="60" rx="8" ry="12" fill="#d0a87e"/><ellipse cx="103" cy="60" rx="8" ry="12" fill="#9a6d43"/><path d="M20 44Q18 98 60 101Q102 98 100 44Q94 8 60 8Q26 8 20 44Z" fill="url(#clay)"/><ellipse cx="44" cy="30" rx="14" ry="8" fill="#fff" opacity=".35" filter="url(#b3)"/></g>`;

/* ---------- shelf objects ---------- */
const PAD = (n) => `<path d="M14 112h92l-6 8H20z" fill="#3a1f06" opacity=".5" filter="url(#b3)"/><path d="M90 14l9 5v96H90z" fill="#8d7f62"/><path d="M6 13h84v102H6z" fill="#c9bc9d"/><path d="M6 12h84v98H6z" fill="url(#page)"/><path d="M6 12h84v16H6z" fill="#26334a"/><path d="M6 12h84v3H6z" fill="#5d7092"/><path d="M6 28h84v5H6z" fill="#000" opacity=".12"/>
${[17, 32, 48, 64, 79].map((x) => `<circle cx="${x}" cy="21" r="3.2" fill="#0c111b"/><path d="M${x} 21V9q0-5 4-4t3 6" fill="none" stroke="url(#metal)" stroke-width="2.8" stroke-linecap="round"/>`).join('')}
${n ? `<text x="48" y="80" text-anchor="middle" font-family="Biro Hand" font-size="64" fill="#23408E" stroke="#23408E" stroke-width="1">${n}</text><text x="48" y="102" text-anchor="middle" font-family="Onest" font-weight="700" font-size="17" fill="${INK}">in a row</text>` : '<path d="M18 50h60M18 68h60M18 86h60" stroke="#b9c4d6" stroke-width="1.5"/>'}`;

const DAYS = ['W', 'T', 'F', 'S', 'S', 'M', 'T'];
const binder = (d, on) => `<rect width="30" height="146" rx="3" fill="url(#${on ? 'bInk' : 'bCream'})"/><rect x="1" width="28" height="2" rx="1" fill="#fff" opacity="${on ? .35 : .8}"/><rect x="4" y="13" width="22" height="${on ? 62 : 30}" rx="1.5" fill="#fffdf6"/><rect x="4" y="13" width="22" height="2" fill="#000" opacity=".18"/><text x="15" y="36" text-anchor="middle" font-family="Onest" font-weight="800" font-size="20" fill="${INK}">${d}</text>`
  + (on ? `<path d="M8 57l5 6 9-12" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` : '') + `<circle cx="15" cy="118" r="8.5" fill="url(#metal)"/><circle cx="15" cy="118" r="5.8" fill="#0a0e16"/>`;
/* today's binder leans until the run is filed, then stands with the rest */
const BINDERS = (played, today) => `<path d="M4 143h226l8 9H12z" fill="#3a1f06" opacity=".6" filter="url(#b3)"/>` + DAYS.slice(0, 6).map((d, k) => `<g transform="translate(${k * 31} 0)">${binder(d, played[k])}</g>`).join('')
  + (today ? `<g transform="translate(186 0)">${binder('T', true)}</g>` : `<g transform="translate(205.5 1.5) rotate(-7.5 0 146)">${binder('T', false)}</g>`);

const WINDOW = `<rect x="7" y="11" width="212" height="284" fill="#5b3510" opacity=".45" filter="url(#b8)"/><g filter="url(#oakH)"><path d="M0 0h210l-15 15H15z" fill="url(#oakTop)"/><path d="M0 280h210l-15-15H15z" fill="url(#oakBot)"/></g><g filter="url(#oakV)"><path d="M0 0l15 15v250L0 280z" fill="url(#oakLeft)"/><path d="M210 0l-15 15v250l15 15z" fill="url(#oakRight)"/></g>
<svg x="15" y="15" width="180" height="250" viewBox="0 0 180 250"><rect width="180" height="250" fill="url(#sky)"/><g filter="url(#b1)"><path d="M14 64q4-18 24-14q10-18 28-6q22-4 22 14q12 2 10 14H12q-8-4 2-8z" fill="#fff" opacity=".95"/><path d="M14 68q40 10 84 0v4H12z" fill="#b9d3e2"/></g>
<g filter="url(#b1)"><path d="M0 204Q18 168 44 190Q62 158 92 188Q116 164 138 190Q160 172 180 194V250H0Z" fill="url(#tree1)"/></g><path d="M147 226V92" stroke="#3b475c" stroke-width="5"/><path d="M145.5 226V92" stroke="#93a1b8" stroke-width="1.5"/><rect x="122" y="60" width="50" height="33" rx="2" fill="#2f3b50"/><rect x="122" y="60" width="50" height="3" fill="#8292ac"/>${[131, 147, 163].map((x) => [70, 84].map((y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fffbe9"/><circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="#c9b98c"/>`).join('')).join('')}
<path d="M0 226Q24 200 52 220Q84 196 112 222Q146 202 180 222V250H0Z" fill="url(#tree2)"/><path d="M30 0h46L-20 250h-46zM96 0h16L16 250H0z" fill="#fff" opacity=".16"/><rect width="180" height="12" fill="url(#inT)" opacity=".7"/><rect width="10" height="250" fill="url(#inL)" opacity=".7"/></svg>
<path d="M108 18v247M18 143h177" stroke="#2a1604" stroke-width="10" opacity=".35" filter="url(#b2)"/><g filter="url(#oakV)"><rect x="100" y="15" width="10" height="250" fill="url(#oakLeft)"/></g><g filter="url(#oakH)"><rect x="15" y="135" width="180" height="10" fill="url(#oakTop)"/></g>
<path d="M-6 300h230l6 10H4z" fill="#5b3510" opacity=".5" filter="url(#b5)"/><g filter="url(#oakH)"><path d="M0 276h210l14 12H-14z" fill="url(#shelfTop)"/><rect x="-14" y="288" width="238" height="13" rx="1.5" fill="url(#shelfEdge)"/></g>`;

/* ---------- the stopwatch: one size, always six digits ---------- */
const SEG = { a: 'M3.6 2h8.8', g: 'M3.6 15h8.8', d: 'M3.6 28h8.8', f: 'M2 3.6v9.8', b: 'M14 3.6v9.8', e: 'M2 16.6v9.8', c: 'M14 16.6v9.8' };
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
function lcd(t) {
  let x = 0, g = '';
  for (const c of t) {
    if (c === ':') { g += `<circle cx="${x + 3.5}" cy="10" r="2.2" fill="#0f1512"/><circle cx="${x + 2.9}" cy="20" r="2.2" fill="#0f1512"/>`; x += 7; continue; }
    for (const s in SEG) g += `<path d="${SEG[s]}" transform="translate(${x} 0)" stroke="#0f1512" stroke-width="3.9" stroke-linecap="round" opacity="${LIT[+c].includes(s) ? 1 : .05}"/>`;
    x += 18;
  }
  return g; /* 6 x 18 + 2 x 7 = 122 wide, whatever the time */
}
const WATCH = (t, live) => `<rect x="10" y="26" width="172" height="112" rx="48" fill="#02050a" opacity=".55" filter="url(#b5)" transform="translate(5 8)"/>
<rect x="74" y="4" width="32" height="20" rx="4" fill="url(#btn)"/><path d="M80 7v14M86 7v14M92 7v14M98 7v14" stroke="#1b2230" stroke-width="1.5" opacity=".6"/><rect x="-13" y="-9" width="26" height="20" rx="4" fill="url(#btn)" transform="translate(23 27) rotate(-44)"/><rect x="-13" y="-9" width="26" height="20" rx="4" fill="url(#btn)" transform="translate(157 27) rotate(44)"/>
<rect x="4" y="18" width="172" height="112" rx="48" fill="#0d121b"/><rect x="7" y="20" width="166" height="107" rx="45" fill="url(#case)"/><path d="M24 40Q34 25 58 24h58" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".38"/>
<text x="90" y="53" text-anchor="middle" font-family="Onest" font-weight="800" font-size="22" fill="${CREAM}">New run in</text>
<rect x="19" y="61" width="142" height="46" rx="8" fill="#0a0e16"/><rect x="22" y="64" width="136" height="40" rx="5.5" fill="url(#lcd)"/><g transform="translate(29 69)" ${live ? 'class="cd"' : ''}>${lcd(t)}</g>`;
