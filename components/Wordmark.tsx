import type { CSSProperties } from 'react';

/**
 * The FootballScouted wordmark: "Football" in amber with the scout's binocular
 * eyes for the "oo", "Scouted" in paper. Self-contained (no shared symbol), so
 * any page can set it in its own bar; size it with font-size on a parent.
 */
const EYES = (
  <>
    <path style={{ fill: 'var(--lens)' }} d="M52.98 249.63A23 23 0 0 1 74.85 219.5L154.62 219.5A23 23 0 0 1 176.83 248.49L162.96 299.92A17 17 0 0 1 146.55 312.5L85.82 312.5A17 17 0 0 1 69.66 300.77Z" />
    <path style={{ fill: 'var(--lens)' }} d="M243.17 248.49A23 23 0 0 1 265.38 219.5L345.15 219.5A23 23 0 0 1 367.02 249.63L350.34 300.77A17 17 0 0 1 334.18 312.5L273.45 312.5A17 17 0 0 1 257.04 299.92Z" />
    <circle style={{ fill: 'var(--pupil)' }} cx="139" cy="237.5" r="24" /><circle style={{ fill: 'var(--lens)' }} cx="148" cy="227.5" r="5" />
    <circle style={{ fill: 'var(--pupil)' }} cx="319" cy="237.5" r="24" /><circle style={{ fill: 'var(--lens)' }} cx="328" cy="227.5" r="5" />
    <path style={{ fill: 'var(--frame)' }} fillRule="evenodd" d="M25.23 235.49A29 29 0 0 1 52.8 197.5L159.84 197.5A41 41 0 0 1 199.43 249.17L182.61 311.57A31 31 0 0 1 152.68 334.5L78.56 334.5A29 29 0 0 1 50.99 314.49ZM52.98 249.63A23 23 0 0 1 74.85 219.5L154.62 219.5A23 23 0 0 1 176.83 248.49L162.96 299.92A17 17 0 0 1 146.55 312.5L85.82 312.5A17 17 0 0 1 69.66 300.77ZM220.57 249.17A41 41 0 0 1 260.16 197.5L367.2 197.5A29 29 0 0 1 394.77 235.49L369.01 314.49A29 29 0 0 1 341.44 334.5L267.32 334.5A31 31 0 0 1 237.39 311.57ZM243.17 248.49A23 23 0 0 1 265.38 219.5L345.15 219.5A23 23 0 0 1 367.02 249.63L350.34 300.77A17 17 0 0 1 334.18 312.5L273.45 312.5A17 17 0 0 1 257.04 299.92Z" />
    <rect style={{ fill: 'var(--frame)' }} x="199" y="230" width="22" height="22" />
    <rect style={{ fill: 'var(--frame)' }} x="45" y="147" width="129" height="22" rx="4" />
    <path style={{ fill: 'var(--frame)', stroke: 'var(--frame)' }} strokeWidth="8" strokeLinejoin="round" d="M222.73 129.50A113.0 113.0 0 0 1 368.75 120.56L360.36 131.76A99.0 99.0 0 0 0 232.43 139.59Z" />
  </>
);

const LENS = ['M52.98 249.63A23 23 0 0 1 74.85 219.5L154.62 219.5A23 23 0 0 1 176.83 248.49L162.96 299.92A17 17 0 0 1 146.55 312.5L85.82 312.5A17 17 0 0 1 69.66 300.77Z', 'M243.17 248.49A23 23 0 0 1 265.38 219.5L345.15 219.5A23 23 0 0 1 367.02 249.63L350.34 300.77A17 17 0 0 1 334.18 312.5L273.45 312.5A17 17 0 0 1 257.04 299.92Z'];
const RIM = ['M25.23 235.49A29 29 0 0 1 52.8 197.5L159.84 197.5A41 41 0 0 1 199.43 249.17L182.61 311.57A31 31 0 0 1 152.68 334.5L78.56 334.5A29 29 0 0 1 50.99 314.49Z', 'M220.57 249.17A41 41 0 0 1 260.16 197.5L367.2 197.5A29 29 0 0 1 394.77 235.49L369.01 314.49A29 29 0 0 1 341.44 334.5L267.32 334.5A31 31 0 0 1 237.39 311.57Z'];
/** The same mark in parts that can move (components/wordmark-think.ts): at rest it is the mark above, line for line. */
const LIVE = (
  <g className="wm-gl">
    {LENS.map((d, i) => (
      <g key={i} className="wm-eye" style={{ transformOrigin: i ? '305px 266px' : '115px 266px' }}>
        <clipPath id={`wm-live-${i}`}><path d={RIM[i]} /></clipPath>
        <g clipPath={`url(#wm-live-${i})`}>
          <path style={{ fill: 'var(--lens)' }} d={d} />
          <g className="wm-pup"><circle style={{ fill: 'var(--pupil)' }} cx={i ? 319 : 139} cy="237.5" r="24" /><circle style={{ fill: 'var(--lens)' }} cx={i ? 328 : 148} cy="227.5" r="5" /></g>
        </g>
      </g>
    ))}
    <path style={{ fill: 'var(--frame)' }} fillRule="evenodd" d={RIM[0]! + LENS[0] + RIM[1] + LENS[1]} />
    <rect style={{ fill: 'var(--frame)' }} x="199" y="230" width="22" height="22" />
    <rect className="wm-brow" style={{ fill: 'var(--frame)' }} x="45" y="147" width="129" height="22" rx="4" />
    <path className="wm-brow" style={{ fill: 'var(--frame)', stroke: 'var(--frame)' }} strokeWidth="8" strokeLinejoin="round" d="M222.73 129.50A113.0 113.0 0 0 1 368.75 120.56L360.36 131.76A99.0 99.0 0 0 0 232.43 139.59Z" />
    {['L', 'R'].map((b) => <path key={b} className="wm-bend" data-b={b} style={{ fill: 'var(--frame)', stroke: 'var(--frame)', display: 'none' }} strokeWidth="8" strokeLinejoin="round" />)}
  </g>
);

/** `live`: in parts, to be played once by wordmark-think.ts. One of these to a page. */
export default function Wordmark({ className = '', live }: { className?: string; live?: boolean }) {
  return (
    <span className={`wordmark ${className}`} style={{ color: '#FBF6EA', whiteSpace: 'nowrap', lineHeight: 1, display: 'inline-block' }}>
      <span style={{ color: '#F5AF3E' }}>F<svg viewBox="25 90 370 245" aria-label="oo" role="img"
        style={{ height: 'calc(.6em * 245 / 138)', width: 'calc(.6em * 370 / 138)', verticalAlign: '-.01em', margin: '0 .03em', '--frame': '#F5AF3E', '--lens': '#FBF6EA', '--pupil': '#19212A', overflow: live ? 'visible' : undefined } as CSSProperties}>{live ? LIVE : EYES}</svg>tball</span>Scouted
    </span>
  );
}
