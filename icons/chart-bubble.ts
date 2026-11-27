import { circle, defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Three bubbles of falling size, [centre x, centre y, radius] in UI units. Each pair's centres sit at least
 * r1 + r2 + 4 apart, so the rings keep a clear gap of ink at 16.
 */
const BUBBLES = [
  [7.5, 15.5, 4.5],
  [16, 7, 3.5],
  [18.5, 19, 2.5],
] as const;

/** Bubble chart: three free circles, no axes. Solid: each bubble fills. */
export default defineIcon({
  id: 'chart-bubble',
  tier: 'standard',
  tags: ['bubble chart', 'bubbles', 'circles', 'analytics', 'statistics', 'data'],
  category: 'data-charts',
  solid: true,
  parts: ({ p, s }) => ({
    bubbles: part(BUBBLES.map(([x, y, r]) => circle(p(x, y), s(r), { fill: true }))),
  }),
  motion: { recipes: [pop(['bubbles'], 'state', 'pop', 60)] },
});
