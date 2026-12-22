import { LEVELS, type Level as L } from '../lib/run-boards';

/** How hard today's is: one, two or three bars filled, and the word. */
export default function Level({ level }: { level: L }) {
  const n = LEVELS.indexOf(level) + 1;
  return (
    <span className="sl-level">
      <svg viewBox="0 0 20 16" width="20" height="16" aria-hidden>
        {[0, 1, 2].map((i) => <rect key={i} className={i < n ? 'is-on' : ''} x={1 + i * 6.5} y={10 - i * 4.5} width="4.5" height={5 + i * 4.5} />)}
      </svg>
      {level}
    </span>
  );
}
