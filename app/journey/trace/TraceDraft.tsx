'use client';
import { useState, type CSSProperties } from 'react';
import ClubBadge, { shortClubName } from '../../../components/ClubBadge';
import { GRADES, GRADE_WORD, type Grade } from '../../../src/lib/chain/grade';
import { plateFit } from '../../../src/lib/name-fit';
import { plateName } from '../../../src/lib/short-name';
import type { Draft, DraftClub, DraftPick } from './data';

type Look = 'bridge' | 'link';
type Reward = 'row' | 'medal' | 'lights';
type Phase = 'open' | 'named' | 'done';

const LOOKS: { look: Look; title: string; rewards: Reward[] }[] = [
  { look: 'bridge', title: 'C. The bridge', rewards: ['row', 'medal', 'lights'] },
  { look: 'link', title: 'A. The link', rewards: ['medal', 'lights'] },
];
const REWARD: Record<Reward, string> = { row: 'Five medals', medal: 'One medal', lights: 'Lights' };
/** How long the name stands on the line before a grade picked at the top is judged. */
const NAMED_MS = 900;

export default function TraceDraft({ draft }: { draft: Draft }) {
  const [show, setShow] = useState<{ pick: DraftPick; run: number }>({ pick: draft.picks[2]!, run: 0 });
  const play = (pick: DraftPick) => setShow({ pick, run: show.run + 1 });
  return (
    <main className="tl">
      <h1>Trace the link</h1>
      <nav className="tl-pick" aria-label="Play an answer">
        {[...draft.picks, draft.miss].map((p) => (
          <button key={p.id} type="button" aria-pressed={show.run > 0 && p.id === show.pick.id} onClick={() => play(p)}>
            {p.grade ? GRADE_WORD[p.grade] : 'Wrong'}
          </button>
        ))}
      </nav>
      {LOOKS.map(({ look, title, rewards }) => (
        <section key={look} className="tl-opt">
          <h2>{title}</h2>
          <div className="tl-row">
            {rewards.map((reward) => (
              <div key={reward} className="tl-way">
                <h3>{REWARD[reward]}</h3>
                <Phone key={show.run} look={look} reward={reward} draft={draft} pick={show.pick} auto={show.run > 0} />
                <div className="tl-five">
                  {draft.picks.map((p) => (
                    <div key={p.id} className={`tl-mini tl-mini--${look}`}><Scene look={look} reward={reward} draft={draft} pick={p} phase="done" still /></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

function Phone({ look, reward, draft, pick, auto }: { look: Look; reward: Reward; draft: Draft; pick: DraftPick; auto: boolean }) {
  const [phase, setPhase] = useState<Phase>(auto ? 'named' : 'open');
  const [hand, setHand] = useState(!auto);
  const obvious = draft.picks[0]!;
  return (
    <div
      className={`tl-phone is-${phase}`}
      onAnimationEnd={(e) => { if (!hand && phase === 'named' && e.animationName === 'tl-wait') setPhase('done'); }}
      style={{ ['--wait' as string]: `${NAMED_MS}ms` }}
    >
      {!hand && phase === 'named' ? <i className="tl-timer" /> : null}
      <Scene look={look} reward={reward} draft={draft} pick={pick} phase={phase} onName={() => setPhase('named')} />
      <div className="tl-act">
        {phase === 'open' ? (
          <>
            <p className="tl-rule">Played for one of <b>{plateName(draft.given.id, draft.given.name)}’s</b> clubs and for <b>{shortClubName(draft.club.club.name)}</b></p>
            <button type="button" className="tl-btn" onClick={() => setPhase('named')}>Name a player</button>
          </>
        ) : phase === 'named' ? (
          <button type="button" className="tl-btn" onClick={() => setPhase('done')}>Lock it in</button>
        ) : (
          <>
            {pick.id !== obvious.id && obvious.via ? (
              <p className="tl-obvious"><ClubBadge clubId={obvious.via.id} club={obvious.via.club} size={30} /><span><small>The obvious one</small>{obvious.name}</span></p>
            ) : null}
            <button type="button" className="tl-btn" onClick={() => { setHand(true); setPhase('open'); }}>Next step</button>
          </>
        )}
      </div>
    </div>
  );
}

/** The board itself: the given player and the club as magnets, the name between them, and what a right answer does. */
function Scene({ look, reward, draft, pick, phase, still = false, onName }: {
  look: Look; reward: Reward; draft: Draft; pick: DraftPick; phase: Phase; still?: boolean; onName?: () => void;
}) {
  const done = phase === 'done', right = done && pick.grade !== null;
  const level = right ? GRADES.indexOf(pick.grade!) + 1 : 0;
  const name = plateName(pick.id, pick.name), fit = plateFit(name);
  const state = !done ? phase : right ? 'right' : 'wrong';
  const Name = onName && phase === 'open' ? 'button' : 'div';
  return (
    <div className={`tl-scene tl-scene--${look} tl-scene--${reward} is-${state} ${still ? 'is-still' : ''}`} data-level={level} style={{ ['--level' as string]: level } as CSSProperties}>
      <i className="tl-rays" aria-hidden />
      <Join look={look} right={right} />
      <div className="tl-mag tl-mag--given">
        <span className="tl-mag__face">{draft.given.image?.url ? <img className="tl-photo" src={draft.given.image.url} alt="" /> : null}</span>
        <b>{plateName(draft.given.id, draft.given.name)}</b>
      </div>
      <div className="tl-mag tl-mag--club">
        <span className="tl-mag__face"><ClubBadge clubId={draft.club.id} club={draft.club.club} size={look === 'bridge' ? 62 : 46} /></span>
        <b>{shortClubName(draft.club.club.name)}</b>
      </div>
      <Name className="tl-plate" {...(Name === 'button' ? { type: 'button' as const, onClick: onName, 'aria-label': 'Name a player' } : {})}>
        <span className={`tl-name ${phase === 'open' ? 'is-blank' : fit.className}`} style={fit.style}>{phase === 'open' ? null : <span>{name.toUpperCase()}</span>}</span>
      </Name>
      <div className="tl-crests" aria-hidden={!right}>
        {right || look === 'link' ? <Crest side="a" c={right ? pick.via : null} /> : null}
        {right || look === 'link' ? <Crest side="b" c={draft.club} /> : null}
        {right ? <i className="tl-spark" /> : null}
      </div>
      {reward === 'lights' ? (
        <div className="tl-lamps" role="img" aria-label={right ? `${level} of 5` : undefined}>
          {GRADES.map((g, i) => <i key={g} className={i < level ? 'is-lit' : ''} style={{ ['--i' as string]: i }} />)}
        </div>
      ) : reward === 'row' ? (
        <div className="tl-set" role="img" aria-label={right ? GRADE_WORD[pick.grade!] : undefined}>
          {GRADES.map((g, i) => <i key={g} className={`tl-set__${g} ${i === level - 1 ? 'is-won' : ''}`} />)}
        </div>
      ) : right ? <Medal grade={pick.grade!} /> : null}
      {state === 'wrong' ? <span className="tl-cross" role="img" aria-label="Doesn’t fit" /> : null}
      {done ? <p className="tl-word">{right ? <>{GRADE_WORD[pick.grade!]} <b>+{pick.points}</b></> : 'Doesn’t fit'}</p> : null}
    </div>
  );
}

function Crest({ side, c }: { side: 'a' | 'b'; c: DraftClub | null }) {
  return <span className={`tl-crest tl-crest--${side} ${c ? '' : 'is-blank'}`}>{c ? <ClubBadge clubId={c.id} club={c.club} size={36} /> : '?'}</span>;
}

/** What joins the two: chalk until it holds, gold when it does. The light runs the same way, end to end. */
function Join({ look, right }: { look: Look; right: boolean }) {
  const path = look === 'bridge' ? 'M103 231 Q187.5 197 272 231 M187.5 214 V306' : 'M84 232 H291';
  return (
    <>
      <svg className="tl-chalk" viewBox="0 0 375 480" aria-hidden><path d={path} /></svg>
      {right ? (
        look === 'bridge'
          ? <><i className="tl-rod tl-rod--drop" /><i className="tl-arch tl-arch--a" /><i className="tl-arch tl-arch--b" /></>
          : <><i className="tl-rod tl-rod--a" /><i className="tl-rod tl-rod--b" /></>
      ) : null}
      {right ? <svg className="tl-beam" viewBox="0 0 375 480" aria-hidden><path pathLength={1} d={path} /></svg> : null}
    </>
  );
}

const STAR = 'M0-10 2.9-3.5 10-2.8 4.7 1.9 6.2 8.9 0 5.2-6.2 8.9-4.7 1.9-10-2.8-2.9-3.5Z';
/** Where each star sits and how big, on a face 100 across. */
const STARS: Record<Grade, [number, number, number][]> = {
  basic: [[50, 50, 2]],
  decent: [[34, 50, 1.4], [66, 50, 1.4]],
  solid: [[50, 36, 1.4], [32, 63, 1.4], [68, 63, 1.4]],
  sharp: [[50, 29, 1.2], [29, 50, 1.2], [71, 50, 1.2], [50, 71, 1.2]],
  elite: [[50, 50, 1.9], [50, 21, .75], [79, 50, .75], [50, 79, .75], [21, 50, .75]],
};

/** Stand-in for the enamel medal the art will be: a star more and a size up each grade, cream, then navy, then gold. */
function Medal({ grade }: { grade: Grade }) {
  return (
    <span className={`tl-medal tl-medal--${grade}`} role="img" aria-label={GRADE_WORD[grade]}>
      {grade === 'elite' ? <svg className="tl-medal__burst" viewBox="-50 -50 100 100" aria-hidden><path d={burst(16, 49, 38)} /></svg> : null}
      <svg className="tl-medal__face" viewBox="0 0 100 100" aria-hidden>
        {STARS[grade].map(([x, y, s]) => <path key={`${x},${y}`} d={STAR} transform={`translate(${x} ${y}) scale(${s})`} />)}
      </svg>
    </span>
  );
}

function burst(points: number, out: number, inn: number): string {
  const at = (i: number) => { const a = (Math.PI * i) / points, r = i % 2 ? inn : out; return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`; };
  return `M${Array.from({ length: points * 2 }, (_, i) => at(i)).join('L')}Z`;
}
