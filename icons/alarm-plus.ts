import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { ALARM_C, alarmParts, alarmR } from './alarm-clock.ts';
import { markArm } from './circle-plus.ts';
import { strokeK } from './clock.ts';

/**
 * circle-plus's plus in the alarm face, in place of the hands: arms 4 where the face has room, held a stroke
 * of ink (+ a quarter) inside the ring.
 */
function facePlus(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const a = Math.min(markArm, alarmR(k) - 2 * k - 0.25);
  const [x, y] = ALARM_C;
  return [line(p(x - a, y), p(x + a, y)), line(p(x, y - a), p(x, y + a))];
}

/**
 * Alarm-plus: alarm-clock with circle-plus's plus in the face instead of the hands (set a new alarm). The
 * plus goes in the face rather than at a corner: the feet and bells leave no free corner. No solid.
 */
export default defineIcon({
  id: 'alarm-plus',
  tier: 'rich',
  tags: ['add alarm', 'new alarm', 'set alarm', 'wake up', 'reminder', 'plus'],
  category: 'time',
  parts: (ctx) => alarmParts(ctx, facePlus(ctx)),
});
