'use client';
import type { CSSProperties, ReactNode } from 'react';
import type { MoleRound, OrderRound, RumoursRound, SeasonRound, ShotRound } from '../../../src/lib/run/recap';
import { Crest, lastName, Mark, Pic, Swap } from './bits';

/** One round a page, one view a kind. Pictures first: a word only where a picture cannot say it. */

/** Check the rumours: the career in crests, the move that never happened struck out, and where they really were. */
export function Rumours({ r }: { r: RumoursRound }) {
  const n = r.stops.length, cols = n <= 5 ? n : Math.ceil(n / 2), fake = r.stops[r.fake]!;
  return (
    <div className="rp-pg rp-rum">
      <div className="rp-who">
        <Pic face={r.player} />
        <h3>{r.player.name}{r.out ? <Mark is="out" /> : null}</h3>
      </div>
      <ol style={{ '--cols': Math.max(4, cols) } as CSSProperties} className={n > 5 ? 'is-two' : undefined}>
        {r.stops.map((s, i) => (
          <li key={i} className={`${i === r.fake ? 'is-false' : ''} ${r.picks.includes(i) ? 'is-mine' : ''}`} title={s.team.name}>
            <Crest team={s.team} size={n > 5 ? 34 : 42} /><b>{s.year}</b>
            <span className="rp-sr">{s.team.name}{i === r.fake ? ', never happened' : ''}</span>
            {r.picks.includes(i) ? <Mark is={i === r.fake ? 'right' : 'wrong'} /> : null}
          </li>
        ))}
      </ol>
      {r.real ? <Swap wrong={<span className="rp-disc"><Crest team={fake.team} size={42} /></span>} right={<><span className="rp-disc"><Crest team={r.real} size={42} /></span><b>{r.real.name}</b></>} /> : null}
    </div>
  );
}

/** Log the shot: the pitch round the goal, where it was struck from and where you put it. */
const ASPECT = 358 / 262;
export function Shot({ r }: { r: ShotRound }) {
  const xs = [r.at.x, r.pin?.x ?? r.at.x, 29, 39], x0 = Math.min(...xs), x1 = Math.max(...xs), deep = Math.max(r.at.y, r.pin?.y ?? 0);
  const h = Math.max(27, deep + 11, (x1 - x0 + 14) / ASPECT), w = h * ASPECT, left = (x0 + x1) / 2 - w / 2, top = -4;
  const at = (p: { x: number; y: number }): CSSProperties => ({ left: `${((p.x - left) / w) * 100}%`, top: `${((p.y - top) / h) * 100}%` });
  const side = (r.pin ? r.pin.x > r.at.x : r.at.x > (x0 + x1) / 2) ? 'is-left' : 'is-right'; // the face goes on the side away from your pin
  return (
    <div className="rp-pg rp-shot">
      <div className="rp-top">
        <h3>{r.scorer.name}</h3>
        <span className="rp-tie">{r.teams.map((t, i) => <span key={i} className="rp-disc" title={t.name}><Crest team={t} size={25} /></span>)}<b>{r.year}</b></span>
      </div>
      <div className="rp-grass">
        <svg viewBox={`${left} ${top} ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={r.off === null ? 'Where it was struck from' : `Your pin, ${r.off.toFixed(1)} metres off`}>
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-60} y={i * 11 - 11} width={190} height={5.5} />)}
          <path d="M30.34 0V-2.6H37.66V0" className="is-net" />
          <path d="M0 60V0H68V60M13.84 0V16.5H54.16V0M24.84 0V5.5H43.16V0M26.7 16.5A9.15 9.15 0 0 0 41.3 16.5" />
          <circle cx={34} cy={11} r={0.35} className="is-spot" />
          {r.pin ? <line x1={r.pin.x} y1={r.pin.y} x2={r.at.x} y2={r.at.y} /> : null}
        </svg>
        <span className={`rp-struck ${side}`} style={at(r.at)}><i /><Pic face={r.scorer} /></span>
        {r.pin ? <span className="rp-pin" style={at(r.pin)}><svg viewBox="0 0 24 32" aria-hidden><path d="M12 31C5 21 1.5 16.5 1.5 11.5a10.5 10.5 0 0 1 21 0C22.5 16.5 19 21 12 31Z" /><circle cx="12" cy="11.5" r="4" /></svg></span> : null}
        <span className="rp-off">{r.out ? <Mark is="out" /> : r.off !== null ? <b>{r.off.toFixed(1)} m</b> : null}</span>
      </div>
    </div>
  );
}

/** Find the mole: the XI on its pitch, your taps marked, the mole struck out and who really started. */
export function Mole({ r }: { r: MoleRound }) {
  const fake = r.lines[r.at[0]]![r.at[1]]!;
  return (
    <div className="rp-pg rp-mole">
      <div className="rp-top">
        <span className="rp-tie is-game" title={r.match}><Crest team={r.team} size={34} /><b>{r.score ?? 'v'}</b><Crest team={r.opponent} size={34} /></span>
        <Swap wrong={<Pic face={fake} />} right={<><Pic face={r.real} /><b>{lastName(r.real.name)}</b></>} />
      </div>
      <div className="rp-grass" style={{ '--n': r.lines.length } as CSSProperties}>
        <svg viewBox="0 0 100 74" preserveAspectRatio="none" aria-hidden>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={i * 18.5} width={100} height={9.25} />)}
          <path d="M3 -2V71H97V-2M27 71V58H73V71M38 -1a12 9 0 0 0 24 0" />
        </svg>
        {r.lines.map((line, l) => (
          <div key={l}>
            {line.map((f, k) => {
              const tap = r.taps.find((t) => t.at[0] === l && t.at[1] === k), mole = l === r.at[0] && k === r.at[1];
              return (
                <span key={k} className={mole ? 'is-false' : undefined}>
                  <Pic face={f}>{tap ? <Mark is={tap.right ? 'right' : 'wrong'} /> : null}</Pic><small title={f.name}>{lastName(f.name)}</small>
                </span>
              );
            })}
          </div>
        ))}
        {r.out ? <span className="rp-off"><Mark is="out" /></span> : null}
      </div>
    </div>
  );
}

/** Line them up: the right order as a rising line, yours underneath. The tabs are the game's lists. */
export function Order({ r, tabs }: { r: OrderRound; tabs: ReactNode }) {
  return (
    <div className="rp-pg rp-ord">
      {tabs}
      <ol>
        {r.line.map((p, i) => (
          <li key={i} style={{ '--up': p.size } as CSSProperties}>
            <Pic face={p.face} /><small title={p.face.name}>{lastName(p.face.name)}</small><span className="rp-step"><b>{p.value}</b>{p.unit ? <em>{p.unit}</em> : null}</span>
          </li>
        ))}
      </ol>
      {r.mine ? (
        <ol className="is-mine" aria-label="Your order">
          {r.mine.map((p, i) => <li key={i}><Pic face={r.line[p]!.face}><Mark is={p === i ? 'right' : 'wrong'} /></Pic><span className="rp-sr">{r.line[p]!.face.name}</span></li>)}
        </ol>
      ) : null}
    </div>
  );
}

/** Read the season: the line running into the club's crest, the top scorer, and your goes at each question. */
export function Season({ r }: { r: SeasonRound }) {
  const W = 340, H = 168, L = 26, R = 50, T = 14, n = r.line.length;
  const nth = (k: number) => `${k}${k % 100 > 10 && k % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`;
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (W - L - R), y = (p: number) => T + ((p - 1) / (r.teams - 1)) * (H - T * 2);
  const d = r.line.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join(''), end = r.line.at(-1)!;
  return (
    <div className="rp-pg rp-sea">
      <div className="rp-top"><h3>{r.club.name}</h3><b className="rp-yr">{r.label}<span>{nth(end)}</span></b></div>
      <div className="rp-chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`League position through the season, finishing ${end} of ${r.teams}`}>
          {[1, 5, 10, 15, r.teams].map((p) => <g key={p}><path d={`M${L} ${y(p)}H${W - R + 6}`} /><text x={L - 7} y={y(p) + 4}>{p}</text></g>)}
          <path d={d} className="is-edge" /><path d={d} className="is-line" style={{ stroke: r.club.colour }} />
        </svg>
        <span className="rp-end" style={{ left: `${((W - R / 2) / W) * 100}%`, top: `${(Math.min(H - 34, Math.max(30, y(end))) / H) * 100}%` }}><Crest team={r.club} size={38} /></span>
      </div>
      <div className="rp-foot">
        {r.top ? <span className="rp-top9">{r.top.faces.map((f) => <Pic key={f.name} face={f} />)}<span><b>{r.top.goals}</b><small>{r.top.faces.map((f) => lastName(f.name)).join(', ')}</small></span></span> : null}
        <span className="rp-goes" aria-label="Your answers">
          {r.asked.map((goes, i) => (
            <span key={i}>
              {goes.map((g, k) => (
                <span key={k} className="rp-go">
                  {g.team ? <span title={g.team.name}><Crest team={g.team} size={34} /></span> : g.face ? <Pic face={g.face} /> : g.text ? <b>{g.text}</b> : <span />}
                  <Mark is={g.right ? 'right' : g.out ? 'out' : 'wrong'} />
                </span>
              ))}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
