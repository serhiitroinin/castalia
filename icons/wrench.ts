import { defineIcon, part, path } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { HANDLE_END, toolPose } from './hammer.ts';

/**
 * Open-end wrench (upright): a round head at the top with a jaw opening straight up, a shank (3.5 wide at 24px, wider at 16) down to the
 * shared handle end, finished round.
 */
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * The outline for stroke `k` (UI units): the shank's half width `W` and the jaw's half width are at least one
 * stroke, so the inside of the shank stays a stroke wide at every size (2.25 at 16px). The head grows with it.
 */
function wrenchD(k: number): string {
  const W = Math.max(1.75, k + 0.2);
  const HEAD_C = 7;
  const HEAD_R = W + 3;
  const JAW_FLOOR = HEAD_C - 0.5;
  const rise = Math.sqrt(HEAD_R ** 2 - W ** 2);
  const [top, neck] = [n(HEAD_C - rise), n(HEAD_C + rise)];
  return [
    `M${12 - W} ${top}`,
    `V${JAW_FLOOR}H${12 + W}V${top}`,
    `A${HEAD_R} ${HEAD_R} 0 0 1 ${12 + W} ${neck}`,
    `V${HANDLE_END - W}`,
    `A${W} ${W} 0 0 1 ${12 - W} ${HANDLE_END - W}`,
    `V${neck}`,
    `A${HEAD_R} ${HEAD_R} 0 0 1 ${12 - W} ${top}Z`,
  ].join('');
}

/**
 * Wrench: an open-end spanner in the shared hand-tool pose (as hammer): jaw at the upper right, shank down to the
 * lower left. One closed outline. Solid: filled.
 */
export default defineIcon({
  id: 'wrench',
  tier: 'standard',
  tags: ['spanner', 'settings', 'repair', 'fix', 'maintenance', 'tool', 'configure'],
  category: 'tools',
  solid: true,
  parts: (ctx) => ({
    wrench: part([path(toolPose(ctx, wrenchD(ctx.stroke / ctx.s(1))), { fill: true })], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [wiggle('wrench')] },
});
