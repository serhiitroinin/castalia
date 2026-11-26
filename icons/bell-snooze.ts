import { defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { badgedBell, CORNER, CORNER_ARM } from './bell-plus.ts';

/**
 * The snooze "z" in bell-plus's corner: as wide as the plus (4.5) and half a unit taller, so the two
 * bars keep more than a stroke of gap at 16. Plain round joins.
 */
export function snoozeZ({ p }: Ctx): Element[] {
  const [x, y] = CORNER;
  const a = CORNER_ARM;
  const l = x - a + 0.75;
  const r = x + a - 0.25;
  const t = y - a;
  const b = y + a;
  return [polyline([p(l, t), p(r, t), p(l, b), p(r, b)])];
}

/**
 * Bell-snooze: the bell with a small "z" at bell-plus's corner, cut back around it the same way
 * (`badgedBell`). No solid.
 */
export default defineIcon({
  id: 'bell-snooze',
  tier: 'standard',
  tags: ['snooze', 'remind later', 'alarm', 'sleep', 'reminder', 'paused'],
  category: 'status',
  parts: (ctx) => badgedBell(ctx, snoozeZ(ctx)),
});
