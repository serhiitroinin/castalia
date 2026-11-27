import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { badgedClock, is16 } from './clock.ts';

/** Exclamation centre (UI units): upright at the right edge, low, where the ring is cut. */
const alertC = (ctx: Ctx): Vec => (is16(ctx) ? [20, 17.75] : [20, 17.5]);

/**
 * circle-alert's exclamation moved onto `alertC` and cut to badge height, as mail-alert: stem 3.5 and dot gap
 * 3; at 16 stem 2.25 and gap 3.
 */
function cornerAlert(ctx: Ctx): Element[] {
  const [cx, cy] = alertC(ctx);
  const at = { ...ctx, p: (x: number, y: number) => ctx.p(x - 12 + cx, y - 12 + cy) } as Ctx;
  return is16(ctx) ? exclamation(at, 2.25, 3) : exclamation(at, 3.5, 3);
}

/**
 * Clock-alert: the clock with circle-alert's exclamation standing at its lower right as a badge (mail-alert's
 * corner mark), ring and hands cut back around it with the badge gap. Overdue, late, deadline. Solid: the disc
 * is notched along the same line, hands cut out.
 */
export default defineIcon({
  id: 'clock-alert',
  tier: 'standard',
  tags: ['overdue', 'late', 'deadline', 'warning', 'time', 'exclamation'],
  category: 'time',
  solid: true,
  parts: (ctx) => badgedClock(ctx, cornerAlert(ctx), alertC(ctx)),
});
