import { RUN_TASKS, type TaskId } from '../../src/lib/run/tasks';
import './game-head.css';

/** Each game's icon, public/journey/icon-<name>.webp. */
const ICON: Record<TaskId, string> = { spoofed: 'rumours', step: 'link', pin: 'shot', mole: 'mole', order: 'order', season: 'season' };

/**
 * The header all six games share on the navy board: the game's icon, its name,
 * and a pip a game in the order they are played. The pip you are on is amber
 * and bigger, the ones behind it filled, the ones ahead faint.
 */
export default function GameHead({ id, at, of = RUN_TASKS.length }: { id: TaskId; at: number; of?: number }) {
  return (
    <header className="gh">
      <img className="gh__icon" src={`/journey/icon-${ICON[id]}.webp`} width={164} height={168} alt="" draggable={false} />
      <h1 className="gh__name">{RUN_TASKS.find((t) => t.id === id)!.name}</h1>
      <span className="gh__pips" role="img" aria-label={`Game ${at + 1} of ${of}`}>
        {Array.from({ length: of }, (_, i) => <i key={i} className={i === at ? 'is-now' : i < at ? 'is-done' : ''} />)}
      </span>
    </header>
  );
}
