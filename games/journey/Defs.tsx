/** The board's shared SVG defs (one hidden SVG on the page): chalk, and the shot's chalk cross (skins.css). */
export default function JourneyDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      {/* Chalk: a wavering edge and a broken grain, for what is drawn on the navy board. In pixels; `-m` is the same in the pitch's metres, `-s` finer, for the Report's small drawings. */}
      {([['jy-chalk', 0.045, 3, 0.7, -3.4, 2.5], ['jy-chalk-m', 0.4, 0.32, 6, -3.4, 2.5], ['jy-chalk-s', 0.05, 2.2, 0.8, -2, 1.95]] as const).map(([id, wave, by, grain, bite, left]) => (
        <filter key={id} id={id} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={wave} numOctaves="2" seed="4" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale={by} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency={grain} numOctaves="2" seed="9" result="n" />
          <feColorMatrix in="n" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${bite} ${left}`} result="g" />
          <feComposite in="d" in2="g" operator="in" />
        </filter>
      ))}
      {/* Where the shot was struck from: a cross drawn by hand in chalk, filling the ball's disc. */}
      <pattern id="jy-spot" patternContentUnits="objectBoundingBox" width="1" height="1">
        <image href="/journey/chalk-x.svg" width="1" height="1" />
      </pattern>
    </svg>
  );
}
