'use client';
import dynamic from 'next/dynamic';
import { allPlayed } from '../../games/itk/lib/progress';
import { allRuns as allSteps } from '../../games/step/lib/progress';
import SpoofedRunTask from '../../games/itk/run/RunTask';
import StepRunTask from '../../games/step/run/RunTask';
import PinRunTask from '../../games/pin/run/RunTask';
import MoleRunTask from '../../games/bluff/run/RunTask';
import OrderRunTask from '../../games/tunnel/run/RunTask';
import SeasonRunTask from '../../games/season-line/run/RunTask';

/** Client only: the board reads the player's own day and storage, and lays itself out from the window. */
const Journey = dynamic(() => import('../../games/journey/Journey'), { ssr: false });

/** Check the rumours and Trace the link play a slice of a daily, so the answers are in that daily's own record: as /api/run/recap reads them. */
const kept = (date: string) => ({
  spoofed: allPlayed()[date]?.picks,
  step: allSteps()[date]?.map((v) => (v ? { id: v.pick.id, grade: v.grade } : null)),
});

/** Each game's RunTask handed to the board. A client module, because components cannot cross from the server as props. */
export default function JourneyRoute() {
  return <Journey tasks={{ spoofed: SpoofedRunTask, step: StepRunTask, pin: PinRunTask, mole: MoleRunTask, order: OrderRunTask, season: SeasonRunTask }} kept={kept} />;
}
