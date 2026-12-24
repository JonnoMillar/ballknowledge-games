/** The board's shared SVG defs (one hidden SVG on the page): the biro's rough edge (journey.css) and the shot's chalk cross (skins.css). */
export default function JourneyDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="jy-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.5" /></filter>
      {/* Where the shot was struck from: a cross drawn by hand in chalk, filling the ball's disc. */}
      <pattern id="jy-spot" patternContentUnits="objectBoundingBox" width="1" height="1">
        <image href="/journey/chalk-x.svg" width="1" height="1" />
      </pattern>
    </svg>
  );
}
