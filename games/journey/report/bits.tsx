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

/** Their photo: one we have checked, or none. Nobody is drawn as a blank figure. */
export const hasPhoto = (f: Face) => !!f.image && f.image.fit !== 'kit';

/** Someone in a picture: their photo, or with none the crest of the club they are known for. Neither: nothing. */
export function Pic({ face, className = '', children }: { face: Face; className?: string; children?: ReactNode }) {
  const club = face.image?.club;
  if (face.shirt) return <span className={`rp-pic is-shirt ${className}`}><img src={face.shirt} alt="" draggable={false} />{children}</span>;
  if (!hasPhoto(face)) return <span className={`rp-pic is-crest ${className}`}>{club ? <img src={crestPath(club)} alt="" draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}{children}</span>;
  return (
    <span className={`rp-pic ${className}`}>
      <span className="rp-pic__in">
        <img src={face.image!.url} alt="" draggable={false} />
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

/** A crest cut out and stuck on the board. */
export const Disc = ({ team }: { team: Team }) => <span className="rp-disc" title={team.name}><Crest team={team} size={0} /></span>;

export type Verdict = 'right' | 'wrong' | 'out';
const SIGN: Record<Verdict, [string, string]> = {
  right: ['Right', 'M4.6 13.2C6.4 14.6 7.8 16.4 9 18.8C11.4 13.2 14.6 8.8 19.8 4.8'], wrong: ['Wrong', 'M5.4 5.6C9.6 9 14.4 13.8 18.6 18.8M18.8 5.2C14 9 9.4 13.8 5.6 18.4'], out: ['Out of time', 'M12 3.6C6.8 3.8 3.8 7.4 3.8 12S7.2 20.2 12 20.2S20.4 16.6 20.2 12S16.8 3.6 11.4 3.7M12 7.6V12.4L15.4 14.4'],
};
export function Mark({ is }: { is: Verdict }) {
  // Chalk, over a line of the board's own navy, so it reads on a photo too.
  return <svg className={`rp-mk is-${is}`} viewBox="0 0 24 24" role="img" aria-label={SIGN[is][0]}><path d={SIGN[is][1]} className="is-under" /><path d={SIGN[is][1]} /></svg>;
}

export const Arrow = ({ className = '' }: { className?: string }) => <svg className={`rp-arrow ${className}`} viewBox="0 0 24 24" aria-hidden><path d="M3.6 12.4C9 11.6 14.4 11.8 20 12M13.6 5.6C15.4 8.2 17.6 10.4 20.2 12C17.4 13.6 15.2 15.8 13.4 18.6" /></svg>;

/** What was false, and what was true. Struck out only if it got past you: a find has its tick, and one mark is enough. */
export function Swap({ wrong, right, caught }: { wrong: ReactNode; right: ReactNode; caught: boolean }) {
  return <span className="rp-swap"><span className={`is-false ${caught ? 'is-caught' : ''}`}>{wrong}</span><Arrow /><span>{right}</span></span>;
}
