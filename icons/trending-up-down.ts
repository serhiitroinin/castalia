import { defineIcon, part } from '@castalia/dsl';
import { ZIG, zigArrow } from './trending-up.ts';

/** trending-up's zig-zag raised 4 and nudged 0.5 left, so the falling arrow has room beneath and the two heads on the right don't pull it off centre. */
const UP = ZIG.map(([x, y]) => [x - 0.5, y - 4] as const);
/**
 * The falling arrow carries on the zig's dip past the valley (10.5, 12.5), starting 3 along so clear ink separates
 * it from the rounded valley and the climb.
 */
const DOWN = [
  [13.5, 15.5],
  [19.5, 21.5],
] as const;
/** Smaller heads than trending-up's, so two fit on one side. */
const HEAD = 3.5;

/** Trending up and down: the rising zig-zag with a second arrow breaking away downward. No solid. */
export default defineIcon({
  id: 'trending-up-down',
  tier: 'standard',
  tags: ['volatility', 'fluctuation', 'trend', 'swing', 'mixed', 'stocks'],
  category: 'data-charts',
  parts: (ctx) => ({
    up: part(zigArrow(ctx, UP, HEAD)),
    down: part(zigArrow(ctx, DOWN, HEAD)),
  }),
});
