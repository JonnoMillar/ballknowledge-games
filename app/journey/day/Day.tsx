'use client';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import SpoofedRunTask from '../../../games/itk/run/RunTask';
import StepRunTask from '../../../games/step/run/RunTask';
import PinRunTask from '../../../games/pin/run/RunTask';
import MoleRunTask from '../../../games/bluff/run/RunTask';
import OrderRunTask from '../../../games/tunnel/run/RunTask';
import SeasonRunTask from '../../../games/season-line/run/RunTask';
import JourneyDefs from '../../../games/journey/Defs';
import { XI_LINES_URL } from '../../../games/journey/board';
import { localDate } from '../../../src/lib/daily';
import { RUN_TASKS, type TaskId } from '../../../src/lib/run/tasks';

const TASKS = { spoofed: SpoofedRunTask, step: StepRunTask, pin: PinRunTask, mole: MoleRunTask, order: OrderRunTask, season: SeasonRunTask };
/** As Journey.tsx lays a skinned game out. */
const SKIN_W = 960, MAX_ZOOM = 1.8;

export default function Day() {
  const q = new URLSearchParams(location.search);
  const i = Math.max(0, RUN_TASKS.findIndex((t) => t.id === (q.get('game') as TaskId)));
  const def = RUN_TASKS[i]!, date = q.get('date') ?? localDate(), Task = TASKS[def.id];
  const panel = useRef<HTMLElement>(null);
  const [score, setScore] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const phone = matchMedia('(max-width: 599px)').matches;
  useLayoutEffect(() => {
    const el = panel.current, wrap = el?.parentElement;
    if (!el || !wrap || phone) return;
    const fit = () => { if (el.scrollHeight > 0) setZoom(Math.min(MAX_ZOOM, wrap.clientWidth / SKIN_W, wrap.clientHeight / el.scrollHeight)); };
    const ro = new ResizeObserver(fit);
    ro.observe(el); ro.observe(wrap);
    return () => ro.disconnect();
  }, [phone, score]);
  const again = () => {
    const all = JSON.parse(localStorage.getItem('run.progress.v1') ?? '{}') as Record<string, { items?: Record<string, unknown> }>;
    if (all[date]?.items) delete all[date].items[def.id];
    localStorage.setItem('run.progress.v1', JSON.stringify(all));
    location.reload();
  };
  return (
    <div className="jy is-ingame is-playing is-skin" style={{ background: '#d9964f url(/journey/cork-detail.webp) 0 0 / 420px auto', backgroundBlendMode: 'soft-light' }}>
      <JourneyDefs />
      <header className="jy-bar">
        <span className="jy-wm H">{date.slice(5)}</span>
        <div className="jy-note"><span className="jy-eb">{i + 1} of {RUN_TASKS.length} · {def.name}</span><span className="jy-rule">{def.rule}</span></div>
        <nav><button type="button" className="jy-board" onClick={again}>Again</button></nav>
      </header>
      <div className="jy-panel-wrap">
        {score !== null ? <p className="H" style={{ font: '900 60px/1 var(--h)', textAlign: 'center' }}>{Math.round(score)} / 100</p> : (
          <section ref={panel} className={`jy-panel run jy-panel--skin jy-skin-${def.id}`} style={{ ...(phone ? {} : { width: SKIN_W, zoom, '--z': zoom }), '--jy-half': XI_LINES_URL } as CSSProperties}>
            <Task date={date} def={def} next={RUN_TASKS[i + 1] ? `Next: ${RUN_TASKS[i + 1]!.name}` : 'File the report'} onDone={(r) => setScore(r.score)} />
          </section>
        )}
      </div>
    </div>
  );
}
