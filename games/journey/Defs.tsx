/**
 * The board's shared SVG defs (one hidden SVG on the page), used by journey.css: the biro's rough edge, and the
 * Pitch Pin skin's paints. The pitch sheet is in the pitch's own metres (games/pin/components/Pitch.tsx: the field
 * is x 0-68, y 0-52.5, goal at the top), so it zooms with the reveal; the field sits on the blank sheet as the
 * printed lines sat on the original art (board.ts draws the same lines on the board).
 */
import { PITCH_SHEET } from './board';

export default function JourneyDefs() {
  const s = PITCH_SHEET;
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="jy-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.5" /></filter>
      <pattern id="jy-pitch-sheet" patternUnits="userSpaceOnUse" x={s.x} y={s.y} width={s.w} height={s.h}>
        <image href="/journey/pitch-sheet.webp" width={s.w} height={s.h} preserveAspectRatio="none" />
      </pattern>
      {/* A thrown pin, pushed in: the board's pin head, filling the pin's disc. */}
      <pattern id="jy-pin-head" patternContentUnits="objectBoundingBox" width="1" height="1">
        <image href="/journey/pin-head.webp" width="1" height="1" preserveAspectRatio="none" />
      </pattern>
      {/* Where it was struck from: a cross in biro, filling the ball's disc. */}
      <pattern id="jy-spot" patternContentUnits="objectBoundingBox" width="1" height="1">
        <path d="M.2 .2L.8 .8M.8 .2L.2 .8" fill="none" stroke="#23408E" strokeWidth=".14" strokeLinecap="round" />
      </pattern>
    </svg>
  );
}
