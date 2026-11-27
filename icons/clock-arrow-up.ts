import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { badgedClock, is16 } from './clock.ts';

/** Corner arrow run (UI units): x 18.5 from y 13.5 to 21.75, longer than calendar-arrow-up's so it reads as a bare arrow. */
const ARROW = { x: 18.5, top: 13.5, bottom: 21.75 } as const;
/** Badge origin: the middle of the arrow run. */
export const CLOCK_ARROW_C: Vec = [ARROW.x, (ARROW.top + ARROW.bottom) / 2];

/**
 * The clock-arrow pair's corner arrow: arrow-up's construction (`arrowBetween`), a plain shaft and open head
 * with wings 3 (2.75 at 16), no tray or baseline. Up and down span the same run, so the pair mirror.
 */
export function clockArrow(ctx: Ctx, dir: 'up' | 'down'): Element[] {
  const wing = is16(ctx) ? 2.75 : 3;
  const top: Vec = [ARROW.x, ARROW.top];
  const bottom: Vec = [ARROW.x, ARROW.bottom];
  return dir === 'up' ? arrowBetween(ctx, bottom, top, wing) : arrowBetween(ctx, top, bottom, wing);
}

/** Hour hand per direction (degrees clockwise from east): later (3 o'clock) going up, earlier (2 o'clock) going down. */
export const CLOCK_ARROW_HOUR = { up: 0, down: -30 } as const;

/**
 * Clock-arrow-up (time up, later): the clock with a bold up arrow at its lower right, ring and hands cut back
 * around it with the badge gap, hands at 3 o'clock (clock-arrow-down's at 2). No solid.
 */
export default defineIcon({
  id: 'clock-arrow-up',
  tier: 'standard',
  tags: ['time', 'later', 'increase', 'forward', 'sort', 'arrow'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, clockArrow(ctx, 'up'), CLOCK_ARROW_C, { hourDeg: CLOCK_ARROW_HOUR.up }),
  motion: { recipes: [nudge('badge', [0, -1])] },
});
