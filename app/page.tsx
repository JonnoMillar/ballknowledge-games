import JourneyPage from './journey/page';

export const metadata = {
  title: { absolute: 'FootballScouted · Daily football games' },
  description: 'Six quick football games a day. What are you worth?',
  icons: { icon: '/hub/office/fs-icon-32.png' },
};

/**
 * Home: the scout's cork board (games/journey), the daily run played on its
 * pieces. It is the whole site: the separate games are off (next.config.ts).
 */
export default function HomePage() {
  return <JourneyPage />;
}
