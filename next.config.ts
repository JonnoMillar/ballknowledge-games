import type { NextConfig } from 'next';

/**
 * The site is the daily run and nothing else (Jonno, 2026-12-26). The separate
 * games' pages still build and open in `next dev`; on the live site their
 * addresses go to the home page. To bring one back, take its lines out of here
 * and give it a way in. Pages are named one by one because public/season-line
 * and public/spoofed hold pictures the run uses. Temporary (307), so a browser
 * does not remember the redirect if a game returns.
 */
const OFF = [
  '/games', '/run', '/hub',
  '/chain', '/chain/archive', '/play/:id', '/deep', '/collection',
  '/step', '/step/archive',
  '/spoofed', '/spoofed/play', '/spoofed/archive',
  '/season-line', '/season-line/play',
  '/pin', '/pin/:id',
  '/rondo', '/rondo/play',
  '/odd-man-out', '/odd-man-out/play',
  '/slugger', '/recall-xi',
];

const config: NextConfig = {
  // A production build into the directory `next dev` is serving from replaces
  // the dev output and kills the running server. Set NEXT_DIST_DIR to check a
  // production build without taking the dev server down with it.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // tsconfig includes .next/types, so a side-by-side build type-checks against
  // the dev server's stale generated types and fails on them. `npm run
  // typecheck` covers the same ground and is the check that matters.
  typescript: { ignoreBuildErrors: Boolean(process.env.NEXT_DIST_DIR) },
  // data/pool.json is ~3 MB and read by the page. Fine for a prototype;
  // revisit before shipping (trim fields, or serve it as a static asset).
  experimental: { largePageDataBytes: 8 * 1024 * 1024 },
  // The site was football-chain.vercel.app until 2026-10-19, then
  // ballknowledge-games.vercel.app until 2026-12-18. Both names stay on the
  // project so nobody else can claim them and serve old links; every request
  // to either moves permanently to the same path on the current name.
  async redirects() {
    const off = process.env.NODE_ENV === 'development' ? [] : OFF.map((source) => ({ source, destination: '/', permanent: false }));
    const hosts = ['football-chain.vercel.app', 'ballknowledge-games.vercel.app'].map((host) => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: host }],
      destination: 'https://footballscouted.vercel.app/:path*',
      permanent: true,
    }));
    return [...hosts, ...off];
  },
  // The server reads its data with readFile at runtime, which file tracing
  // cannot see. Without this a serverless deploy builds cleanly and then
  // fails every request with ENOENT.
  outputFileTracingIncludes: {
    '/**': [
      './data/pool.json',
      './data/clubs.json',
      './data/images.json',
      './data/portraits.json',
      './data/credits.json',
      './data/player-views.json',
      './content/chains/*.json',
      './content/puzzles/*.json',
      './games/pin/data/packs/*.json',
      './games/pin/data/run.json',
      './games/itk/data/days.json',
      './games/step/data/days.json',
      './games/step/data/ruler.json',
      './games/season-line/data/*.json',
    ],
  },
};

export default config;
