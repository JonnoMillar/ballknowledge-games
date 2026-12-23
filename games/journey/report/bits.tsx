import type { ReactNode } from 'react';
import ClubBadge from '../../../components/ClubBadge';
import { crestPath } from '../../../src/lib/clubs';
import type { Face, Team } from '../../../src/lib/run/recap';

/** What every round of the Report is drawn with: a face, a crest or flag, a tick or cross, and wrong giving way to right. */

/** A name in a small space: the part a fan says. "Van" and "De" stay on. */
export function lastName(name: string): string {
  const w = name.split(' '), from = w.findIndex((x, i) => i > 0 && /^(van|von|de|di|da|dos|del|der|den|ter|el|al|le|la|mac)$/i.test(x));
  return w.length < 2 ? name : from > 0 ? w.slice(from).join(' ') : w.at(-1)!;
}

export function Pic({ face, className = '', children }: { face: Face; className?: string; children?: ReactNode }) {
  const kit = !face.image || face.image.fit === 'kit', club = face.image?.club;
  return (
    <span className={`rp-pic ${className}`} style={{ '--ground': face.ground } as React.CSSProperties}>
      <span className="rp-pic__in">
        {kit ? <><i aria-hidden />{club ? <img className="rp-pic__crest" src={crestPath(club)} alt="" draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; /* a club with no crest: the figure alone */ }} /> : null}</> : <img src={face.image!.url} alt="" draggable={false} />}
      </span>
      {children}
    </span>
  );
}

/** A crest, a flag, or the first letters of a side with neither. */
/** `size` 0: whatever the disc it sits on gives it (report.css). */
export function Crest({ team, size }: { team: Team; size: number }) {
  if (team.club) return <ClubBadge clubId={team.club.id} club={team.club.view} size={size} />;
  if (team.flag) return <img className="rp-flag" src={`/flags/${team.flag}.svg`} alt="" style={size ? { height: size * 0.7 } : undefined} />;
  return <span className="rp-code" style={size ? { fontSize: size * 0.4 } : undefined}>{team.name.slice(0, 3).toUpperCase()}</span>;
}

/** A crest on its enamel ring. */
export const Disc = ({ team }: { team: Team }) => <span className="rp-disc" title={team.name}><Crest team={team} size={0} /></span>;

export type Verdict = 'right' | 'wrong' | 'out';
const SIGN: Record<Verdict, [string, string]> = {
  right: ['Right', 'M4 8.6l2.8 2.8L12 5.4'], wrong: ['Wrong', 'M5 5l6 6M11 5l-6 6'], out: ['Out of time', 'M8 4.4V8l2.4 1.6'],
};
export function Mark({ is }: { is: Verdict }) {
  return <svg className={`rp-mk is-${is}`} viewBox="0 0 16 16" role="img" aria-label={SIGN[is][0]}><path d={SIGN[is][1]} /></svg>;
}

export const Arrow = ({ className = '' }: { className?: string }) => <svg className={`rp-arrow ${className}`} viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" /></svg>;

/** What was false, and what was true. Struck out only if it got past you: a find has its tick, and one mark is enough. */
export function Swap({ wrong, right, caught }: { wrong: ReactNode; right: ReactNode; caught: boolean }) {
  return <span className="rp-swap"><span className={`is-false ${caught ? 'is-caught' : ''}`}>{wrong}</span><Arrow /><span>{right}</span></span>;
}
