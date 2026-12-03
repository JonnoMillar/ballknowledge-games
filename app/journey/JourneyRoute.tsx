'use client';
import dynamic from 'next/dynamic';
import SpoofedRunTask from '../../games/itk/run/RunTask';
import StepRunTask from '../../games/step/run/RunTask';
import PinRunTask from '../../games/pin/run/RunTask';
import MoleRunTask from '../../games/bluff/run/RunTask';
import OrderRunTask from '../../games/tunnel/run/RunTask';
import SeasonRunTask from '../../games/season-line/run/RunTask';

/** Client only: the board reads the player's own day and storage, and lays itself out from the window. */
const Journey = dynamic(() => import('../../games/journey/Journey'), { ssr: false });

/** Each game's RunTask handed to the board. A client module, because components cannot cross from the server as props. */
export default function JourneyRoute() {
  return <Journey tasks={{ spoofed: SpoofedRunTask, step: StepRunTask, pin: PinRunTask, mole: MoleRunTask, order: OrderRunTask, season: SeasonRunTask }} />;
}
