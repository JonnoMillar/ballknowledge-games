/** The board's shared SVG defs (one hidden SVG on the page): the biro's rough edge (journey.css) and the shot's pin (skins.css). */
export default function JourneyDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="jy-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.5" /></filter>
      {/* The pin on the pitch: the magnet, its tip on the spot (skins.css sets the disc that carries it above the spot). */}
      <pattern id="jy-pin-magnet" patternContentUnits="objectBoundingBox" width="1" height="1">
        <image href="/journey/parts/pin.webp" width="1" height="1" preserveAspectRatio="xMidYMid meet" />
      </pattern>
    </svg>
  );
}
