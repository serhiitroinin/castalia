import { defineIcon, line, part } from '@castalia/dsl';
import { playTriangle } from './play.ts';

/** Triangle at 0.75 of PLAY (8.25 × 10.5); bars as in circle-pause, 4.5 apart, 1.5 shorter than the triangle each end. */
const K = 0.75;
const ALONG = 11 * K;
const HALF = (14 * K) / 2;
const BAR_HALF = HALF - 1;
/** Centreline gap from the triangle's tip to the first bar and between the bars: two strokes at 16px. */
const GAP = 4.5;

/** Play / pause toggle: a small soft play triangle followed by circle-pause's two bars. A control glyph: no solid. */
export default defineIcon({
  id: 'play-pause',
  tier: 'standard',
  glyph: true,
  tags: ['toggle', 'resume', 'media', 'audio', 'music', 'player'],
  category: 'media',
  parts: (ctx) => {
    const { p } = ctx;
    const width = ALONG + 2 * GAP;
    const base = 12 - width / 2 - 0.25;
    const bar1 = base + ALONG + GAP;
    const bar2 = bar1 + GAP;
    return {
      play: part([playTriangle(ctx, base, 12, K)]),
      pause: part([
        line(p(bar1, 12 - BAR_HALF), p(bar1, 12 + BAR_HALF)),
        line(p(bar2, 12 - BAR_HALF), p(bar2, 12 + BAR_HALF)),
      ]),
    };
  },
});
