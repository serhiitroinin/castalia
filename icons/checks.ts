import { defineIcon, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { scaledCheck } from './check.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** check.ts's tick scaled by `k` and centred on x `cx` (UI units), heel reach 1.5 as on check. */
function tick({ p, s }: Ctx, k: number, cx: number): Element {
  const [a, b, c] = scaledCheck(k).map(([x, y]): Vec => [x - 12 + cx, y]);
  return polyline([p(...a!), [...p(...b!), s(1.5)], p(...c!)]);
}

/**
 * Check-check: two of check.ts's ticks side by side (0.8 scale), the second one step right. The front tick stays
 * whole; the back tick's short leg is cut back where it meets the front tick's long leg (camera's `clearOf`, the
 * badge gap), so only a stub of it shows. The step is 6 (6.5 at 16) so the long legs keep a stroke of air.
 * A glyph: no solid.
 */
export default defineIcon({
  id: 'checks',
  tier: 'lean',
  glyph: true,
  tags: ['done', 'read', 'delivered', 'checks', 'double', 'complete'],
  category: 'actions',
  parts: (ctx) => {
    const step = is16(ctx) ? 6.5 : 6;
    const k = 0.8;
    const front = tick(ctx, k, 12 - step / 2);
    const back = tick(ctx, k, 12 + step / 2);
    return {
      front: part([front]),
      back: part(clearOf(ctx, [back], [front])),
    };
  },
});
