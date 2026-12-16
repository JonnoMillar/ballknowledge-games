import { redirect } from 'next/navigation';
import JourneyPage from './journey/page';
import { isBoardId } from '../src/server/board';

export const metadata = {
  title: { absolute: 'FootballScouted · Daily football games' },
  description: 'Daily football games for people with real ball knowledge: today’s assignment, and every daily on the board.',
  icons: { icon: '/hub/office/fs-icon-32.png' },
};

/**
 * Home: the scout's cork board (games/journey), the daily run played on its
 * pieces. The older office hub (games/hub) is no longer routed. `/?c=NNN` is how
 * the old Chain links reached a board, before Chain moved to `/chain`; they still land on it.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  if (isBoardId(c)) redirect(`/play/${c}`);
  return <JourneyPage />;
}
