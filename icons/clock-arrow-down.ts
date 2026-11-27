import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { CLOCK_ARROW_C, CLOCK_ARROW_HOUR, clockArrow } from './clock-arrow-up.ts';
import { badgedClock } from './clock.ts';

/**
 * Clock-arrow-down (time down, earlier): clock-arrow-up mirrored, the same bold corner arrow pointing down,
 * ring and hands cut back around it with the badge gap, hands at 2 o'clock (clock-arrow-up's at 3). No solid.
 */
export default defineIcon({
  id: 'clock-arrow-down',
  tier: 'standard',
  tags: ['time', 'earlier', 'decrease', 'back', 'sort', 'arrow'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, clockArrow(ctx, 'down'), CLOCK_ARROW_C, { hourDeg: CLOCK_ARROW_HOUR.down }),
  motion: { recipes: [nudge('badge', [0, 1])] },
});
