'use client';
import { useState, type ReactNode } from 'react';
import ClubBadge, { shortClubName } from '../../../components/ClubBadge';
import { StickerFace, solid } from '../../../components/Sticker';
import JourneyDefs from '../../../games/journey/Defs';
import { GRADE_WORD } from '../../../src/lib/chain/grade';
import { plateFit } from '../../../src/lib/name-fit';
import { plateName } from '../../../src/lib/short-name';
import type { Draft, DraftClub, DraftPick } from './data';

type Look = 'link' | 'record' | 'bridge';
type State = 'open' | 'picked' | 'right' | 'wrong';

const OPTIONS: { look: Look; title: string; line: string }[] = [
  { look: 'link', title: 'A. The link', line: 'The two clubs that connect him close up when you are right. My pick.' },
  { look: 'record', title: 'B. The record', line: 'His games for each club, written in.' },
  { look: 'bridge', title: 'C. The bridge', line: 'No middle card. The biggest name of the three, across both.' },
];
const STATES: State[] = ['open', 'picked', 'right', 'wrong'];
const WORD: Record<State, string> = { open: 'Open', picked: 'Name chosen', right: 'Right', wrong: 'Wrong' };

export default function TraceDraft({ draft }: { draft: Draft }) {
  return (
    <main className="jy-prev tl">
      <JourneyDefs />
      <h1>Trace the link: the middle card</h1>
      <p className="jy-prev__lede">Hazard to AC Milan. Real answers, real grades.</p>
      {OPTIONS.map((o) => <Option key={o.look} {...o} draft={draft} />)}
    </main>
  );
}

function Option({ look, title, line, draft }: { look: Look; title: string; line: string; draft: Draft }) {
  const [play, setPlay] = useState(0);
  const solidPick = draft.picks[2]!;
  return (
    <section className="jy-prev__opt">
      <h2>{title}</h2>
      <p>{line} <button type="button" onClick={() => setPlay(play + 1)}>Play it again</button></p>
      <div className="tl-row">
        {STATES.map((s) => (
          <figure key={s} className="tl-phone">
            <figcaption>{WORD[s]}</figcaption>
            <Phone key={s === 'right' || s === 'wrong' ? play : 0} look={look} state={s} draft={draft} pick={s === 'wrong' ? draft.miss : solidPick} />
          </figure>
        ))}
      </div>
      <div className={`tl-grades tl-grades--${look}`}>
        <div className="jy-panel--skin jy-skin-step tl-panel">
          {draft.picks.map((p) => <Middle key={p.id} look={look} state="right" pick={p} club={draft.club} still />)}
        </div>
      </div>
    </section>
  );
}

function Phone({ look, state, draft, pick }: { look: Look; state: State; draft: Draft; pick: DraftPick }) {
  const given = plateName(draft.given.id, draft.given.name), club = shortClubName(draft.club.club.name);
  const obvious = draft.picks[0]!;
  const link = <span className={`tl-line is-${state}`} aria-hidden />;
  return (
    <div className="tl-screen">
      <div className="jy-panel--skin jy-skin-step tl-panel">
        <div className={`step-track tl-track tl-track--${look}`}>
          <StickerFace player={draft.given} image={draft.given.image ?? undefined} ground={solid(draft.given.ground)} className="sticker--still" flag={false} />
          {look === 'bridge' ? null : <>{link}<Middle look={look} state={state} pick={pick} club={draft.club} />{link}</>}
          <ClubCard c={draft.club} />
          {look === 'bridge' ? <Middle look={look} state={state} pick={pick} club={draft.club} /> : null}
        </div>
        <section className="step-act tl-act">
          {state === 'open' ? (
            <>
              <p className="step-act__rule">Played for one of <b>{given}’s</b> clubs and for <b>{club}</b></p>
              <button type="button" className="lobby-play">Name a player</button>
            </>
          ) : state === 'picked' ? (
            <>
              <button type="button" className="lobby-play">Lock it in</button>
              <button type="button" className="lobby-quiet lobby-small">Change</button>
            </>
          ) : (
            <>
              <div className="step-verdict tl-verdict">
                {state === 'right' ? <p className="step-points display">+{pick.points} <span>points</span></p> : <p className="step-verdict__head display">Doesn’t fit</p>}
                <div className="step-obvious">
                  {obvious.via ? <ClubBadge clubId={obvious.via.id} club={obvious.via.club} size={34} /> : null}
                  <div className="step-obvious__text">
                    <span className="step-via__kicker">The obvious one</span>
                    <b>{obvious.name}</b>
                    {obvious.via ? <span className="step-obvious__via">via {shortClubName(obvious.via.club.name)}</span> : null}
                  </div>
                </div>
              </div>
              <button type="button" className="lobby-play">Next step</button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function ClubCard({ c }: { c: DraftClub }) {
  const name = shortClubName(c.club.name), plate = plateFit(name);
  return (
    <div className="sticker sticker--still step-club">
      <div className="sticker__photo"><span className="step-club__crest"><ClubBadge clubId={c.id} club={c.club} size={52} /></span></div>
      <div className="sticker__plate"><span className={`sticker__name ${plate.className}`} style={plate.style}>{name.toUpperCase()}</span></div>
    </div>
  );
}

/** The middle: the pick as the thing that joins the two, in its grade's case once it holds, crossed out when it does not. */
function Middle({ look, state, pick, club, still = false }: { look: Look; state: State; pick: DraftPick; club: DraftClub; still?: boolean }) {
  const right = state === 'right', named = state !== 'open';
  const name = plateName(pick.id, pick.name), plate = plateFit(name);
  const via = right ? pick.via : null;
  const label = <span className={`tl-name ${named ? plate.className : 'is-blank'}`} style={plate.style}>{named ? name.toUpperCase() : null}</span>;
  const disc = (c: DraftClub | null, side: string) => (
    <span className={`tl-disc tl-disc--${side} ${c ? '' : 'is-blank'}`}>{c ? <ClubBadge clubId={c.id} club={c.club} size={look === 'bridge' ? 34 : 36} /> : '?'}</span>
  );
  const row = (c: DraftClub | null, games: number | undefined) => (
    <span className="tl-rec">
      {c ? <ClubBadge clubId={c.id} club={c.club} size={30} /> : <span className="tl-rec__q">?</span>}
      <span className={`tl-rec__n ${games === undefined ? 'is-blank' : ''}`}>{games === undefined ? null : games === 1 ? '1 game' : `${games} games`}</span>
    </span>
  );
  const face: ReactNode = look === 'link'
    ? <span className="tl-card tl-card--link"><span className="tl-discs">{disc(via, 'a')}{disc(club, 'b')}</span>{label}</span>
    : look === 'record'
      ? <span className="tl-card tl-card--record">{label}{row(via, right ? pick.games?.[0] : undefined)}{row(club, right ? pick.games?.[1] : undefined)}</span>
      : <span className="tl-card tl-card--bridge">{disc(via, 'a')}{label}{disc(club, 'b')}</span>;
  return (
    <div className={`tl-mid tl-mid--${look} is-${state} ${still ? 'is-still' : ''}`}>
      {look === 'bridge' && !still ? <><i className={`tl-drop tl-drop--a is-${state}`} /><i className={`tl-drop tl-drop--b is-${state}`} /></> : null}
      {right && pick.grade ? (
        <div className={`slab slab--${pick.grade} tl-case`}>
          <span className="slab__face" aria-hidden><span className="slab__inlay" /><span className="slab__glint" /></span>
          <span className="slab__label display">{GRADE_WORD[pick.grade]}</span>
          <span className="slab__well">{face}</span>
        </div>
      ) : (
        <div className="step-gap">{face}{state === 'wrong' ? <span className="step-miss step-miss--sm" aria-label="Doesn’t fit" /> : null}</div>
      )}
    </div>
  );
}
